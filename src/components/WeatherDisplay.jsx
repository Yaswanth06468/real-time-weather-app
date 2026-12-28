import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import AirRoundedIcon from '@mui/icons-material/AirRounded'
import ArrowDownwardRoundedIcon from '@mui/icons-material/ArrowDownwardRounded'
import ArrowUpwardRoundedIcon from '@mui/icons-material/ArrowUpwardRounded'
import CloudQueueRoundedIcon from '@mui/icons-material/CloudQueueRounded'
import WaterDropOutlinedIcon from '@mui/icons-material/WaterDropOutlined'

/**
 * Displays the normalized real-time weather data returned by weatherApi.js.
 */
function WeatherDisplay({ weather }) {
  if (!weather) {
    return null
  }

  const metrics = [
    {
      label: 'Min Temp',
      value: `${weather.tempMin}°C`,
      icon: <ArrowDownwardRoundedIcon fontSize="small" />,
    },
    {
      label: 'Max Temp',
      value: `${weather.tempMax}°C`,
      icon: <ArrowUpwardRoundedIcon fontSize="small" />,
    },
    {
      label: 'Humidity',
      value: `${weather.humidity}%`,
      icon: <WaterDropOutlinedIcon fontSize="small" />,
    },
    {
      label: 'Wind Speed',
      value: `${weather.windSpeed} m/s`,
      icon: <AirRoundedIcon fontSize="small" />,
    },
  ]

  return (
    <Card className="fade-slide-up" sx={{ bgcolor: 'background.paper' }}>
      <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
        <Stack spacing={3}>
          {/* Header Row: City, Country, Description, Temperature */}
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            sx={{
              justifyContent: 'space-between',
              alignItems: { xs: 'flex-start', sm: 'center' },
            }}
          >
            <Stack spacing={0.75}>
              <Stack
                direction="row"
                spacing={1.25}
                sx={{ alignItems: 'center', flexWrap: 'wrap' }}
              >
                <Typography
                  variant="h4"
                  component="h3"
                  sx={{ fontSize: { xs: '1.6rem', sm: '2rem' }, color: 'text.primary' }}
                >
                  {weather.city}
                </Typography>
                {weather.country && (
                  <Chip
                    label={weather.country}
                    size="small"
                    color="primary"
                    variant="outlined"
                    sx={{
                      bgcolor: 'rgba(21, 101, 192, 0.06)',
                      borderColor: 'rgba(21, 101, 192, 0.25)',
                    }}
                  />
                )}
              </Stack>

              <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
                <CloudQueueRoundedIcon fontSize="small" color="primary" />
                <Typography
                  variant="body1"
                  sx={{ color: 'text.secondary', textTransform: 'capitalize' }}
                >
                  {weather.description}
                </Typography>
              </Stack>
            </Stack>

            <Box
              sx={{
                px: 2.5,
                py: 1.5,
                borderRadius: 4,
                bgcolor: 'rgba(21, 101, 192, 0.07)',
                border: '1px solid #DCE8F6',
              }}
            >
              <Typography
                variant="h3"
                component="p"
                sx={{
                  m: 0,
                  fontSize: { xs: '2.25rem', sm: '2.75rem' },
                  color: 'primary.dark',
                  lineHeight: 1.1,
                }}
              >
                {weather.temperature}°C
              </Typography>
            </Box>
          </Stack>

          {/* Detail Metrics Grid */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
              gap: 1.75,
            }}
          >
            {metrics.map((metric) => (
              <Box
                key={metric.label}
                sx={{
                  p: 2,
                  borderRadius: 3.5,
                  bgcolor: '#F8FBFF',
                  border: '1px solid #E2ECF7',
                }}
              >
                <Stack
                  direction="row"
                  spacing={0.75}
                  sx={{ alignItems: 'center', color: 'primary.main', mb: 0.75 }}
                >
                  {metric.icon}
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                    {metric.label}
                  </Typography>
                </Stack>
                <Typography
                  variant="h6"
                  component="p"
                  sx={{ m: 0, color: 'text.primary', fontSize: '1.15rem' }}
                >
                  {metric.value}
                </Typography>
              </Box>
            ))}
          </Box>
        </Stack>
      </CardContent>
    </Card>
  )
}

export default WeatherDisplay
