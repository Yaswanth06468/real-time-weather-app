// Centralized configuration for the OpenWeatherMap REST APIs.
// Vite only exposes environment variables that start with "VITE_".
// Reminder: frontend environment variables are bundled into browser code and are NOT secret.

const PLACEHOLDER_KEY = 'your_openweathermap_api_key_here'

export const OPENWEATHER_CONFIG = {
  apiKey: import.meta.env.VITE_OPENWEATHER_API_KEY?.trim() ?? '',
  baseUrl:
    import.meta.env.VITE_OPENWEATHER_BASE_URL?.trim() ||
    'https://api.openweathermap.org/data/2.5',
  geoBaseUrl:
    import.meta.env.VITE_OPENWEATHER_GEO_URL?.trim() ||
    'https://api.openweathermap.org/geo/1.0',
}

/**
 * Checks whether a real OpenWeatherMap API key is set in the local .env file.
 * Returns only a boolean so the secret key itself is never exposed in the UI.
 */
export function isApiKeyConfigured() {
  return (
    OPENWEATHER_CONFIG.apiKey.length > 0 &&
    OPENWEATHER_CONFIG.apiKey !== PLACEHOLDER_KEY
  )
}
