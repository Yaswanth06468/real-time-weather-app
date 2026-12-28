import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import AcUnitRoundedIcon from '@mui/icons-material/AcUnitRounded'
import AirRoundedIcon from '@mui/icons-material/AirRounded'
import CloudQueueRoundedIcon from '@mui/icons-material/CloudQueueRounded'
import LocationOnRoundedIcon from '@mui/icons-material/LocationOnRounded'
import SpeedRoundedIcon from '@mui/icons-material/SpeedRounded'
import UmbrellaRoundedIcon from '@mui/icons-material/UmbrellaRounded'
import WaterDropOutlinedIcon from '@mui/icons-material/WaterDropOutlined'

import {
  formatCoordinates,
  formatObservationTime,
  formatTemperature,
  formatWindSpeed,
  getWeatherTheme,
} from '../utils/weatherUtils.js'

/**
 * Formats non-temperature numeric weather readings safely.
 * Using Number.isFinite() ensures valid zero values like 0% still display properly.
 */
function formatReading(value, unit) {
  return Number.isFinite(value) ? `${value}${unit}` : '--'
}

/**
 * Reusable weather information card receiving weather data and temperature unit via props.
 * Dynamically adapts its icon, background, and accent styling to the current weather,
 * with freezing/frost conditions (<= 0°C) taking priority over normal themes.
 */
function WeatherInfoBox({ weather, unit = 'C' }) {
  // Conditional rendering guard for missing, undefined, or incomplete weather data.
  if (!weather || typeof weather !== 'object' || !weather.city) {
    return (
      <Card
        className="fade-slide-up"
        sx={{
          bgcolor: 'background.paper',
          borderStyle: 'dashed',
          borderColor: '#BFD7F2',
        }}
      >
        <CardContent sx={{ p: { xs: 3, sm: 4 }, textAlign: 'center' }}>
          <Stack spacing={1.25} sx={{ alignItems: 'center' }}>
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: 3,
                display: 'grid',
                placeItems: 'center',
                bgcolor: 'rgba(21, 101, 192, 0.08)',
                color: 'primary.main',
              }}
            >
              <CloudQueueRoundedIcon />
            </Box>
            <Typography variant="h6" component="h3" sx={{ color: 'text.primary' }}>
              No weather data available
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 420 }}>
              Search for a city above to display live temperature, humidity, wind
              speed, and sky conditions.
            </Typography>
          </Stack>
        </CardContent>
      </Card>
    )
  }

  // Destructure the weather prop so every field is easy to read and reuse.
  const {
    city,
    state,
    country,
    coord,
    temperature,
    feelsLike,
    pressure,
    precipitation,
    precipitationChance,
    humidity,
    windSpeed,
    conditionId,
    conditionMain,
    description,
    observedAt,
    timezoneOffset,
  } = weather

  const safeDescription =
    typeof description === 'string' && description.trim()
      ? description.trim()
      : 'Unavailable'

  // Determine dynamic theme using original Celsius temperature (freezing <= 0°C takes priority)
  // and OpenWeatherMap condition ID / main group when available.
  const weatherTheme = getWeatherTheme(
    safeDescription,
    temperature,
    conditionId,
    conditionMain,
  )
  const WeatherIcon = weatherTheme.Icon
  const showFrostOverlay = weatherTheme.key === 'frost' || weatherTheme.key === 'snow'
  const regionBadge = [state, country].filter(Boolean).join(', ')
  const coordsLabel = formatCoordinates(coord)
  const observedLabel = formatObservationTime(observedAt, timezoneOffset)

  const hasPrecipChance = Number.isFinite(precipitationChance)
  const metrics = [
    {
      label: 'Precipitation',
      value: hasPrecipChance ? `${precipitationChance}%` : formatReading(precipitation, ' mm'),
      detail:
        hasPrecipChance && Number.isFinite(precipitation)
          ? `${precipitation} mm (last 1h)`
          : '',
      icon: <UmbrellaRoundedIcon fontSize="small" />,
    },
    {
      label: 'Humidity',
      value: formatReading(humidity, '%'),
      detail: '',
      icon: <WaterDropOutlinedIcon fontSize="small" />,
    },
    {
      label: 'Wind Speed',
      value: formatWindSpeed(windSpeed),
      detail: '',
      icon: <AirRoundedIcon fontSize="small" />,
    },
    {
      label: 'Pressure',
      value: formatReading(pressure, ' hPa'),
      detail: '',
      icon: <SpeedRoundedIcon fontSize="small" />,
    },
  ]

  return (
    <Card
      className="fade-slide-up"
      data-weather-theme={weatherTheme.key}
      sx={{
        bgcolor: 'background.paper',
        overflow: 'hidden',
        border: `1px solid ${weatherTheme.cardBorder}`,
        transition: 'border-color 320ms ease, box-shadow 320ms ease',
      }}
    >
      {/* Dynamic weather summary banner */}
      <Box
        sx={{
          p: { xs: 2.5, sm: 3.5 },
          color: weatherTheme.textColor,
          background: weatherTheme.bannerBackground,
          position: 'relative',
          overflow: 'hidden',
          transition: 'background 420ms ease, color 320ms ease',
        }}
      >
        {/* Decorative orb or frost sparkle overlay */}
        {showFrostOverlay && (
          <Box
            aria-hidden="true"
            className="frost-overlay"
            sx={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
            }}
          />
        )}

        <Box
          aria-hidden="true"
          sx={{
            position: 'absolute',
            top: -50,
            right: -40,
            width: 190,
            height: 190,
            borderRadius: '50%',
            background: weatherTheme.isLightBanner
              ? 'rgba(255, 255, 255, 0.35)'
              : 'rgba(255, 255, 255, 0.1)',
            pointerEvents: 'none',
          }}
        />

        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2.5}
          sx={{
            position: 'relative',
            justifyContent: 'space-between',
            alignItems: { xs: 'flex-start', sm: 'center' },
          }}
        >
          <Stack spacing={1}>
            <Stack
              direction="row"
              spacing={1}
              sx={{ alignItems: 'center', flexWrap: 'wrap' }}
            >
              <LocationOnRoundedIcon fontSize="small" sx={{ opacity: 0.9 }} />
              <Typography
                variant="h4"
                component="h3"
                sx={{
                  fontSize: { xs: '1.55rem', sm: '2rem' },
                  lineHeight: 1.2,
                  color: weatherTheme.textColor,
                }}
              >
                {city}
              </Typography>
              {regionBadge && (
                <Chip
                  label={regionBadge}
                  size="small"
                  sx={{
                    bgcolor: weatherTheme.chipBg,
                    color: weatherTheme.textColor,
                    border: `1px solid ${weatherTheme.chipBorder}`,
                    fontWeight: 700,
                  }}
                />
              )}
            </Stack>

            <Stack
              direction="row"
              spacing={1}
              sx={{ alignItems: 'center', flexWrap: 'wrap' }}
            >
              <Typography
                variant="body1"
                sx={{
                  color: weatherTheme.mutedTextColor,
                  textTransform: 'capitalize',
                  fontWeight: 500,
                }}
              >
                {safeDescription}
              </Typography>
              <Chip
                icon={
                  weatherTheme.isFreezing ? (
                    <AcUnitRoundedIcon
                      sx={{
                        fontSize: '14px !important',
                        color: `${weatherTheme.iconColor} !important`,
                      }}
                    />
                  ) : undefined
                }
                label={weatherTheme.label}
                size="small"
                sx={{
                  height: 24,
                  fontSize: '0.72rem',
                  bgcolor: weatherTheme.chipBg,
                  color: weatherTheme.textColor,
                  border: `1px solid ${weatherTheme.chipBorder}`,
                }}
              />
            </Stack>

            {(coordsLabel || observedLabel) && (
              <Typography
                variant="caption"
                sx={{ color: weatherTheme.mutedTextColor, opacity: 0.9 }}
              >
                {[coordsLabel, observedLabel ? `Observed ${observedLabel}` : '']
                  .filter(Boolean)
                  .join(' · ')}
              </Typography>
            )}
          </Stack>

          <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
            <Box
              className="gentle-float"
              sx={{
                width: { xs: 56, sm: 68 },
                height: { xs: 56, sm: 68 },
                borderRadius: 4,
                display: 'grid',
                placeItems: 'center',
                bgcolor: weatherTheme.badgeBg,
                border: `1px solid ${weatherTheme.badgeBorder}`,
                backdropFilter: 'blur(6px)',
                flexShrink: 0,
              }}
            >
              <WeatherIcon
                sx={{
                  fontSize: { xs: 32, sm: 40 },
                  color: weatherTheme.iconColor,
                }}
              />
            </Box>

            <Stack spacing={0.5} sx={{ alignItems: { xs: 'flex-start', sm: 'flex-end' } }}>
              <Typography
                variant="h2"
                component="p"
                sx={{
                  m: 0,
                  fontSize: { xs: '2.5rem', sm: '3.25rem' },
                  lineHeight: 1,
                  color: weatherTheme.textColor,
                  fontWeight: 800,
                }}
              >
                {formatTemperature(temperature, unit)}
              </Typography>
              {Number.isFinite(feelsLike) && (
                <Typography
                  variant="caption"
                  sx={{
                    color: weatherTheme.mutedTextColor,
                    fontWeight: 600,
                    lineHeight: 1.2,
                  }}
                >
                  Feels like {formatTemperature(feelsLike, unit)}
                </Typography>
              )}
            </Stack>
          </Stack>
        </Stack>
      </Box>

      {/* Bottom responsive metric cards tinted to complement the active theme */}
      <CardContent sx={{ p: { xs: 2, sm: 3 }, bgcolor: '#FFFFFF' }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
            gap: { xs: 1.5, sm: 2 },
          }}
        >
          {metrics.map((metric) => (
            <Box
              key={metric.label}
              sx={{
                p: { xs: 1.75, sm: 2.25 },
                borderRadius: 3.5,
                bgcolor: weatherTheme.metricBg,
                border: `1px solid ${weatherTheme.metricBorder}`,
                transition:
                  'transform 180ms ease, border-color 220ms ease, background-color 280ms ease, box-shadow 180ms ease',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  borderColor: weatherTheme.metricHoverBorder,
                  boxShadow: '0 8px 18px -12px rgba(21, 101, 192, 0.25)',
                },
              }}
            >
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1 }}>
                <Box
                  sx={{
                    width: 30,
                    height: 30,
                    borderRadius: 2,
                    display: 'grid',
                    placeItems: 'center',
                    bgcolor: weatherTheme.metricIconBg,
                    color: weatherTheme.metricAccent,
                    flexShrink: 0,
                  }}
                >
                  {metric.icon}
                </Box>
                <Typography
                  variant="caption"
                  sx={{ color: 'text.secondary', fontWeight: 600 }}
                >
                  {metric.label}
                </Typography>
              </Stack>

              <Typography
                variant="h6"
                component="p"
                sx={{
                  m: 0,
                  color: 'text.primary',
                  fontSize: { xs: '1.1rem', sm: '1.25rem' },
                  fontWeight: 700,
                }}
              >
                {metric.value}
              </Typography>
              {metric.detail && (
                <Typography
                  variant="caption"
                  sx={{ color: 'text.secondary', display: 'block', mt: 0.25 }}
                >
                  {metric.detail}
                </Typography>
              )}
            </Box>
          ))}
        </Box>
      </CardContent>
    </Card>
  )
}

export default WeatherInfoBox
