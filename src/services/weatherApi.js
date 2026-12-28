import { OPENWEATHER_CONFIG, isApiKeyConfigured } from './apiConfig.js'

const GEO_CACHE_TTL_MS = 5 * 60 * 1000
const GEO_CACHE_MAX_ENTRIES = 25
const geoCache = new Map()

/**
 * Clears the in-memory geocoding suggestion cache (useful for tests or manual resets).
 * Weather observations are never cached so every fetch retrieves fresh API data.
 */
export function clearLocationCache() {
  geoCache.clear()
}

function getCachedLocations(cacheKey) {
  const entry = geoCache.get(cacheKey)
  if (!entry) {
    return null
  }

  if (Date.now() - entry.timestamp > GEO_CACHE_TTL_MS) {
    geoCache.delete(cacheKey)
    return null
  }

  // Refresh LRU order on read.
  geoCache.delete(cacheKey)
  geoCache.set(cacheKey, entry)
  return entry.results
}

function setCachedLocations(cacheKey, results) {
  if (geoCache.size >= GEO_CACHE_MAX_ENTRIES) {
    const oldestKey = geoCache.keys().next().value
    geoCache.delete(oldestKey)
  }

  geoCache.set(cacheKey, { results, timestamp: Date.now() })
}

/**
 * Normalizes and deduplicates raw OpenWeatherMap Geocoding results.
 */
function normalizeLocations(rawList) {
  if (!Array.isArray(rawList)) {
    return []
  }

  const seen = new Set()
  const results = []

  for (const item of rawList) {
    if (!item?.name || !Number.isFinite(item.lat) || !Number.isFinite(item.lon)) {
      continue
    }

    const name = String(item.name).trim()
    const state = typeof item.state === 'string' ? item.state.trim() : ''
    const country = typeof item.country === 'string' ? item.country.trim() : ''
    const dedupeKey = [
      name.toLowerCase(),
      state.toLowerCase(),
      country.toLowerCase(),
      item.lat.toFixed(2),
      item.lon.toFixed(2),
    ].join('|')

    if (seen.has(dedupeKey)) {
      continue
    }
    seen.add(dedupeKey)

    results.push({
      id: `${item.lat.toFixed(4)},${item.lon.toFixed(4)}`,
      name,
      state,
      country,
      lat: item.lat,
      lon: item.lon,
    })
  }

  return results
}

/**
 * Extracts the fields our UI needs from OpenWeatherMap's raw Current Weather JSON response.
 * Preserves exact raw Celsius and m/s values so unit conversion never suffers double-rounding.
 * When a geocoded location is provided, its clean name/state/country are preserved so sub-ward
 * station names returned by lat/lon lookups do not replace the user's selected place.
 */
export function formatWeatherData(rawData, selectedLocation = null) {
  if (!rawData || !rawData.main || !rawData.name) {
    throw new Error('Unexpected response format received from the weather service.')
  }

  const primaryWeather = Array.isArray(rawData.weather) ? rawData.weather[0] : null
  const apiLat = Number.isFinite(rawData.coord?.lat) ? rawData.coord.lat : null
  const apiLon = Number.isFinite(rawData.coord?.lon) ? rawData.coord.lon : null
  const lat = Number.isFinite(selectedLocation?.lat) ? selectedLocation.lat : apiLat
  const lon = Number.isFinite(selectedLocation?.lon) ? selectedLocation.lon : apiLon
  const rain1h = Number.isFinite(rawData.rain?.['1h']) ? rawData.rain['1h'] : 0
  const snow1h = Number.isFinite(rawData.snow?.['1h']) ? rawData.snow['1h'] : 0
  const precipitation = Number((rain1h + snow1h).toFixed(2))

  const city = selectedLocation?.name?.trim() || rawData.name
  const state = selectedLocation?.state?.trim() || ''
  const country = selectedLocation?.country?.trim() || rawData.sys?.country || ''
  const coord = apiLat !== null && apiLon !== null ? { lat: apiLat, lon: apiLon } : lat !== null && lon !== null ? { lat, lon } : null
  const location =
    lat !== null && lon !== null
      ? {
          id: `${lat.toFixed(4)},${lon.toFixed(4)}`,
          name: city,
          state,
          country,
          lat,
          lon,
        }
      : null

  return {
    city,
    state,
    country,
    location,
    coord,
    temperature: Number.isFinite(rawData.main.temp) ? rawData.main.temp : null,
    feelsLike: Number.isFinite(rawData.main.feels_like) ? rawData.main.feels_like : null,
    tempMin: Number.isFinite(rawData.main.temp_min) ? rawData.main.temp_min : null,
    tempMax: Number.isFinite(rawData.main.temp_max) ? rawData.main.temp_max : null,
    pressure: Number.isFinite(rawData.main.pressure)
      ? Math.round(rawData.main.pressure)
      : null,
    precipitation,
    precipitationChance: null,
    humidity: Number.isFinite(rawData.main.humidity) ? rawData.main.humidity : null,
    windSpeed: Number.isFinite(rawData.wind?.speed) ? rawData.wind.speed : null,
    conditionId: Number.isFinite(primaryWeather?.id) ? primaryWeather.id : null,
    conditionMain: primaryWeather?.main ?? '',
    iconCode: primaryWeather?.icon ?? '',
    description: primaryWeather?.description ?? 'Unavailable',
    observedAt: Number.isFinite(rawData.dt) ? rawData.dt : null,
    timezoneOffset: Number.isFinite(rawData.timezone) ? rawData.timezone : null,
  }
}

/**
 * Builds a friendly error message based on the HTTP status returned by OpenWeatherMap.
 */
function buildHttpErrorMessage(status, query, errorPayload) {
  if (status === 404) {
    return `Location "${query}" was not found. Please check the spelling or add a region/country code (for example, "London, GB").`
  }

  if (status === 401) {
    return 'Invalid OpenWeatherMap API key. Double-check VITE_OPENWEATHER_API_KEY in your .env file (newly created keys can take a few minutes to activate).'
  }

  if (status === 429) {
    return 'Too many requests right now (API rate limit reached). Please wait a moment and try again.'
  }

  if (errorPayload?.message) {
    return `Weather request failed: ${errorPayload.message}`
  }

  return `Unable to fetch weather data right now (HTTP ${status}).`
}

function assertApiKey() {
  if (!isApiKeyConfigured()) {
    throw new Error(
      'OpenWeatherMap API key is missing. Add your key to the .env file as VITE_OPENWEATHER_API_KEY and restart npm run dev.',
    )
  }
}

/**
 * Searches worldwide locations (cities, towns, villages, localities, districts)
 * using the free OpenWeatherMap Geocoding API (/geo/1.0/direct).
 * Reuses a short-lived in-memory cache to minimize unnecessary requests.
 */
export async function searchLocations(query, { signal, limit = 5 } = {}) {
  const trimmedQuery = typeof query === 'string' ? query.trim() : ''
  if (trimmedQuery.length < 2) {
    return []
  }

  assertApiKey()

  const cacheKey = `${trimmedQuery.toLowerCase()}|${limit}`
  const cached = getCachedLocations(cacheKey)
  if (cached) {
    return cached
  }

  const normalizedGeoUrl = OPENWEATHER_CONFIG.geoBaseUrl.replace(/\/+$/, '')
  const params = new URLSearchParams({
    q: trimmedQuery,
    limit: String(limit),
    appid: OPENWEATHER_CONFIG.apiKey,
  })

  let response
  try {
    response = await fetch(`${normalizedGeoUrl}/direct?${params.toString()}`, {
      signal,
      cache: 'no-store',
    })
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw error
    }
    throw new Error('Network error. Please check your internet connection and try again.')
  }

  if (!response.ok) {
    let errorPayload = null
    try {
      errorPayload = await response.json()
    } catch {
      errorPayload = null
    }

    throw new Error(buildHttpErrorMessage(response.status, trimmedQuery, errorPayload))
  }

  const rawList = await response.json()
  const locations = normalizeLocations(rawList)
  setCachedLocations(cacheKey, locations)
  return locations
}

/**
 * Fetches live weather data (and matching 3h precipitation probability) using exact
 * latitude and longitude coordinates returned by the Geocoding API.
 * Always uses cache: 'no-store' so stale observations are never returned.
 */
export async function fetchWeatherByCoordinates(location, { signal } = {}) {
  if (!location || !Number.isFinite(location.lat) || !Number.isFinite(location.lon)) {
    throw new Error('Please select a valid location with geographical coordinates.')
  }

  assertApiKey()

  const normalizedBaseUrl = OPENWEATHER_CONFIG.baseUrl.replace(/\/+$/, '')
  const weatherParams = new URLSearchParams({
    lat: String(location.lat),
    lon: String(location.lon),
    appid: OPENWEATHER_CONFIG.apiKey,
    units: 'metric',
  })

  let response
  try {
    response = await fetch(`${normalizedBaseUrl}/weather?${weatherParams.toString()}`, {
      signal,
      cache: 'no-store',
    })
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw error
    }
    throw new Error('Network error. Please check your internet connection and try again.')
  }

  if (!response.ok) {
    let errorPayload = null
    try {
      errorPayload = await response.json()
    } catch {
      errorPayload = null
    }

    throw new Error(
      buildHttpErrorMessage(response.status, location.name || 'selected location', errorPayload),
    )
  }

  const data = await response.json()
  const formatted = formatWeatherData(data, location)

  // Fetch matching 3h forecast precipitation probability (pop, 0..1) at the same coordinates.
  // Fails softly so current weather always still renders.
  let precipitationChance = null
  try {
    const forecastParams = new URLSearchParams({
      lat: String(location.lat),
      lon: String(location.lon),
      appid: OPENWEATHER_CONFIG.apiKey,
      units: 'metric',
      cnt: '1',
    })
    const forecastResponse = await fetch(
      `${normalizedBaseUrl}/forecast?${forecastParams.toString()}`,
      { signal, cache: 'no-store' },
    )
    if (forecastResponse.ok) {
      const forecastData = await forecastResponse.json()
      const pop = forecastData?.list?.[0]?.pop
      if (Number.isFinite(pop)) {
        precipitationChance = Math.round(pop * 100)
      }
    }
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw error
    }
    precipitationChance = null
  }

  return {
    ...formatted,
    precipitationChance,
  }
}

/**
 * Convenience helper that geocodes a place name and fetches weather for its top match.
 * WeatherApp prefers calling searchLocations() + fetchWeatherByCoordinates() so users can
 * choose the exact location whenever multiple matches exist.
 */
export async function fetchWeatherByCity(city, { signal } = {}) {
  const trimmedCity = typeof city === 'string' ? city.trim() : ''

  if (!trimmedCity) {
    throw new Error('Please enter a valid location name.')
  }

  const matches = await searchLocations(trimmedCity, { signal, limit: 1 })
  if (matches.length === 0) {
    throw new Error(
      `Location "${trimmedCity}" was not found. Please check the spelling or add a region/country code.`,
    )
  }

  return fetchWeatherByCoordinates(matches[0], { signal })
}
