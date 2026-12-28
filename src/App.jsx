import { useCallback, useEffect, useRef, useState } from 'react'
import Alert from '@mui/material/Alert'
import AlertTitle from '@mui/material/AlertTitle'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import Container from '@mui/material/Container'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import PublicRoundedIcon from '@mui/icons-material/PublicRounded'
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded'
import ScheduleRoundedIcon from '@mui/icons-material/ScheduleRounded'
import WbSunnyRoundedIcon from '@mui/icons-material/WbSunnyRounded'

import Header from './components/Header.jsx'
import LocationSelector from './components/LocationSelector.jsx'
import SearchBox from './components/SearchBox.jsx'
import UnitToggle from './components/UnitToggle.jsx'
import WeatherInfoBox from './components/WeatherInfoBox.jsx'
import WeatherInsights from './components/WeatherInsights.jsx'
import { fetchWeatherByCoordinates, searchLocations } from './services/weatherApi.js'

/**
 * Formats the Last Updated timestamp with seconds so consecutive updates are clearly visible.
 */
function formatLastUpdated(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return ''
  }

  return date.toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

/**
 * Root component (WeatherApp) acting as the single source of truth for weather state.
 * Demonstrates Lifting State Up and unidirectional data flow:
 * - State (weather, unit, lastUpdated, isLoading, error, candidateLocations) flows DOWN via props.
 * - Events flow UP from SearchBox, LocationSelector, and UnitToggle through callbacks.
 */
function WeatherApp() {
  // Single source of truth: original raw API values stay unchanged when unit toggles.
  const [weather, setWeather] = useState(null)
  const [unit, setUnit] = useState('C')
  const [lastUpdated, setLastUpdated] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [pendingQuery, setPendingQuery] = useState('')
  const [candidateLocations, setCandidateLocations] = useState([])

  // Tracks the latest in-flight request so stale or aborted requests cannot overwrite fresh data.
  const activeRequestRef = useRef(null)

  const clearCandidates = useCallback(() => {
    setCandidateLocations([])
    setPendingQuery('')
  }, [])

  // Fetches live weather directly from latitude/longitude returned by Geocoding.
  const loadWeatherForLocation = useCallback(async (location) => {
    activeRequestRef.current?.abort()
    const controller = new AbortController()
    activeRequestRef.current = controller

    setIsLoading(true)
    setError('')
    setWeather(null)
    setLastUpdated(null)
    setCandidateLocations([])
    setPendingQuery('')

    try {
      const data = await fetchWeatherByCoordinates(location, { signal: controller.signal })

      if (activeRequestRef.current === controller) {
        setWeather(data)
        setLastUpdated(new Date())
      }
    } catch (err) {
      if (err?.name === 'AbortError') {
        return
      }

      if (activeRequestRef.current === controller) {
        setError(err?.message || 'Unable to fetch weather data right now.')
      }
    } finally {
      if (activeRequestRef.current === controller) {
        setIsLoading(false)
      }
    }
  }, [])

  // Geocodes a free-text search. Shows LocationSelector whenever multiple matches exist
  // so users never get silently redirected to the wrong region or country.
  const handleSearch = useCallback(async (query) => {
    activeRequestRef.current?.abort()
    const controller = new AbortController()
    activeRequestRef.current = controller

    setIsLoading(true)
    setError('')
    setWeather(null)
    setLastUpdated(null)
    setCandidateLocations([])
    setPendingQuery('')

    try {
      const matches = await searchLocations(query, { signal: controller.signal, limit: 5 })

      if (activeRequestRef.current !== controller) {
        return
      }

      if (matches.length === 0) {
        setError(
          `Location "${query}" was not found. Try adding a region or country code (for example, "Araku, IN" or "London, GB").`,
        )
        return
      }

      if (matches.length > 1) {
        setPendingQuery(query)
        setCandidateLocations(matches)
        return
      }

      const data = await fetchWeatherByCoordinates(matches[0], { signal: controller.signal })

      if (activeRequestRef.current === controller) {
        setWeather(data)
        setLastUpdated(new Date())
      }
    } catch (err) {
      if (err?.name === 'AbortError') {
        return
      }

      if (activeRequestRef.current === controller) {
        setError(err?.message || 'Unable to fetch weather data right now.')
      }
    } finally {
      if (activeRequestRef.current === controller) {
        setIsLoading(false)
      }
    }
  }, [])

  // Abort any in-flight search if WeatherApp unmounts.
  useEffect(() => {
    return () => {
      activeRequestRef.current?.abort()
    }
  }, [])

  const formattedUpdatedAt = formatLastUpdated(lastUpdated)

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header stageLabel="Live Weather" />

      <Container
        component="main"
        maxWidth="lg"
        sx={{ flex: 1, py: { xs: 4, sm: 6 } }}
      >
        {/* Hero Card */}
        <Card
          className="fade-slide-up"
          sx={{
            mb: 3,
            border: 'none',
            color: '#FFFFFF',
            background:
              'linear-gradient(135deg, #0D47A1 0%, #1565C0 52%, #0288D1 100%)',
            boxShadow: '0 20px 44px -18px rgba(13, 71, 161, 0.45)',
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          <Box
            aria-hidden="true"
            sx={{
              position: 'absolute',
              top: -60,
              right: -50,
              width: 240,
              height: 240,
              borderRadius: '50%',
              background: 'rgba(255, 255, 255, 0.1)',
              pointerEvents: 'none',
            }}
          />
          <CardContent sx={{ p: { xs: 3, sm: 4.5 }, position: 'relative' }}>
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              spacing={3}
              sx={{
                alignItems: { xs: 'flex-start', md: 'center' },
                justifyContent: 'space-between',
              }}
            >
              <Box sx={{ maxWidth: 640 }}>
                <Chip
                  icon={<PublicRoundedIcon sx={{ color: '#FFFFFF !important' }} />}
                  label="Global Forecasts"
                  size="small"
                  sx={{
                    mb: 2,
                    bgcolor: 'rgba(255, 255, 255, 0.18)',
                    color: '#FFFFFF',
                    border: '1px solid rgba(255, 255, 255, 0.25)',
                  }}
                />
                <Typography
                  variant="h4"
                  component="h1"
                  sx={{
                    fontSize: { xs: '1.75rem', sm: '2.25rem' },
                    lineHeight: 1.2,
                    mb: 1.25,
                  }}
                >
                  Real-Time Weather Dashboard
                </Typography>
                <Typography
                  variant="body1"
                  sx={{
                    color: 'rgba(255, 255, 255, 0.88)',
                    lineHeight: 1.65,
                    maxWidth: 580,
                  }}
                >
                  Search any city, town, village, or locality worldwide for live
                  temperatures, precipitation, humidity, wind speed, and pressure
                  in °C or °F.
                </Typography>
              </Box>

              <Box
                className="gentle-float"
                sx={{
                  width: { xs: 72, sm: 88 },
                  height: { xs: 72, sm: 88 },
                  borderRadius: 5,
                  display: 'grid',
                  placeItems: 'center',
                  bgcolor: 'rgba(255, 255, 255, 0.16)',
                  border: '1px solid rgba(255, 255, 255, 0.28)',
                  backdropFilter: 'blur(8px)',
                  flexShrink: 0,
                }}
              >
                <WbSunnyRoundedIcon
                  sx={{ fontSize: { xs: 40, sm: 50 }, color: '#FDE047' }}
                />
              </Box>
            </Stack>
          </CardContent>
        </Card>

        {/* Search Box Card with Worldwide Geocoding Autocomplete */}
        <Card
          className="fade-slide-up"
          sx={{
            mb: 3,
            animationDelay: '60ms',
            bgcolor: 'background.paper',
          }}
        >
          <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
            <Stack spacing={2.25}>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1.5}
                sx={{
                  alignItems: { xs: 'flex-start', sm: 'center' },
                  justifyContent: 'space-between',
                }}
              >
                <Box>
                  <Typography variant="h6" component="h2" sx={{ mb: 0.5 }}>
                    Search Weather Worldwide
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Search cities, towns, villages, districts, or localities
                  </Typography>
                </Box>

                <UnitToggle unit={unit} onChange={setUnit} />
              </Stack>

              <SearchBox
                onSearch={handleSearch}
                onSuggest={searchLocations}
                onSelectLocation={loadWeatherForLocation}
                isLoading={isLoading}
              />
            </Stack>
          </CardContent>
        </Card>

        {/* Dismissible Error Alert */}
        {error && (
          <Alert
            severity="error"
            onClose={() => setError('')}
            sx={{
              mb: 3,
              borderRadius: 3.5,
              border: '1px solid rgba(211, 47, 47, 0.25)',
            }}
          >
            <AlertTitle sx={{ fontWeight: 700 }}>Unable to load weather</AlertTitle>
            {error}
          </Alert>
        )}

        {/* Loading Indicator */}
        {isLoading && (
          <Card sx={{ mb: 3, bgcolor: 'background.paper' }}>
            <CardContent sx={{ p: 3.5 }}>
              <Stack
                direction="row"
                spacing={2}
                sx={{ alignItems: 'center', justifyContent: 'center' }}
              >
                <CircularProgress size={24} />
                <Typography variant="body1" color="text.secondary">
                  Fetching real-time weather data...
                </Typography>
              </Stack>
            </CardContent>
          </Card>
        )}

        {/* Location Disambiguation Picker when multiple matches are returned */}
        {!isLoading && candidateLocations.length > 1 && (
          <LocationSelector
            query={pendingQuery}
            locations={candidateLocations}
            onSelect={loadWeatherForLocation}
            onDismiss={clearCandidates}
            isLoading={isLoading}
          />
        )}

        {/* Weather Result Section (data and unit flow DOWN through props) */}
        {weather && (
          <Stack spacing={1.5} sx={{ mb: 4 }}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1.25}
              sx={{
                alignItems: { xs: 'flex-start', sm: 'center' },
                justifyContent: 'space-between',
                px: 0.5,
              }}
            >
              {formattedUpdatedAt && (
                <Chip
                  icon={<ScheduleRoundedIcon fontSize="small" />}
                  label={`Last updated: ${formattedUpdatedAt}`}
                  size="small"
                  variant="outlined"
                  sx={{
                    bgcolor: 'rgba(255, 255, 255, 0.85)',
                    borderColor: '#DCE8F6',
                    color: 'text.secondary',
                  }}
                />
              )}

              <Button
                size="small"
                variant="text"
                startIcon={<RefreshRoundedIcon fontSize="small" />}
                disabled={isLoading}
                onClick={() =>
                  weather.location
                    ? loadWeatherForLocation(weather.location)
                    : handleSearch(weather.city)
                }
                sx={{ color: 'primary.main' }}
              >
                Refresh {weather.city}
              </Button>
            </Stack>

            <WeatherInfoBox weather={weather} unit={unit} />
          </Stack>
        )}

        {/* Practical Weather Insights & Outdoor Guidance */}
        <WeatherInsights weather={weather} unit={unit} />
      </Container>

      <Box
        component="footer"
        sx={{
          py: 3,
          textAlign: 'center',
          borderTop: '1px solid',
          borderColor: 'divider',
          bgcolor: 'rgba(255, 255, 255, 0.6)',
        }}
      >
        <Container maxWidth="lg">
          <Typography variant="body2" color="text.secondary">
            Real-Time Weather Dashboard · Weather data powered by OpenWeatherMap
          </Typography>
        </Container>
      </Box>
    </Box>
  )
}

export default WeatherApp
