import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import AirRoundedIcon from '@mui/icons-material/AirRounded'
import CheckroomRoundedIcon from '@mui/icons-material/CheckroomRounded'
import DeviceThermostatRoundedIcon from '@mui/icons-material/DeviceThermostatRounded'
import UmbrellaRoundedIcon from '@mui/icons-material/UmbrellaRounded'
import WaterDropOutlinedIcon from '@mui/icons-material/WaterDropOutlined'

import { getWeatherInsights } from '../utils/weatherUtils.js'

const INSIGHT_ICONS = {
  clothing: CheckroomRoundedIcon,
  humidity: WaterDropOutlinedIcon,
  wind: AirRoundedIcon,
  sky: DeviceThermostatRoundedIcon,
}

/**
 * Displays practical, weather-focused comfort and outdoor insights derived from
 * the active city's live conditions (no extra API calls required).
 */
function WeatherInsights({ weather, unit = 'C' }) {
  const insights = getWeatherInsights(weather, unit)
  const isRainy =
    weather?.description?.toLowerCase().includes('rain') ||
    weather?.description?.toLowerCase().includes('drizzle') ||
    weather?.description?.toLowerCase().includes('shower')

  return (
    <Box component="section" aria-label="Weather insights">
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={0.5}
        sx={{
          alignItems: { xs: 'flex-start', sm: 'baseline' },
          justifyContent: 'space-between',
          mb: 2,
          px: 0.5,
        }}
      >
        <Typography variant="h6" component="h2" sx={{ color: 'text.primary' }}>
          {weather?.city ? `Today’s Outlook for ${weather.city}` : 'Weather Highlights'}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Comfort, air feel, wind, and daily temperature guidance
        </Typography>
      </Stack>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
          gap: 2.5,
        }}
      >
        {insights.map((item, index) => {
          const IconComponent =
            item.id === 'sky' && isRainy
              ? UmbrellaRoundedIcon
              : INSIGHT_ICONS[item.id] ?? DeviceThermostatRoundedIcon

          return (
            <Card
              key={item.id}
              className="fade-slide-up"
              sx={{
                height: '100%',
                animationDelay: `${60 + index * 60}ms`,
                bgcolor: 'background.paper',
                '&:hover': {
                  transform: 'translateY(-3px)',
                  borderColor: '#90CAF9',
                  boxShadow: '0 14px 30px -14px rgba(21, 101, 192, 0.22)',
                },
              }}
            >
              <CardContent sx={{ p: { xs: 2.5, sm: 3 }, height: '100%' }}>
                <Stack spacing={1.75} sx={{ height: '100%' }}>
                  <Stack
                    direction="row"
                    spacing={1.5}
                    sx={{
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <Box
                      sx={{
                        width: 44,
                        height: 44,
                        borderRadius: 3,
                        display: 'grid',
                        placeItems: 'center',
                        bgcolor: 'rgba(21, 101, 192, 0.09)',
                        color: 'primary.main',
                        flexShrink: 0,
                      }}
                    >
                      <IconComponent />
                    </Box>
                    <Chip
                      label={item.badge}
                      size="small"
                      sx={{
                        bgcolor: 'rgba(2, 136, 209, 0.1)',
                        color: 'primary.dark',
                        fontSize: '0.75rem',
                      }}
                    />
                  </Stack>

                  <Box>
                    <Typography
                      variant="h6"
                      component="h3"
                      sx={{ fontSize: '1.05rem', mb: 0.75, color: 'text.primary' }}
                    >
                      {item.title}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{ color: 'text.secondary', lineHeight: 1.6 }}
                    >
                      {item.description}
                    </Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          )
        })}
      </Box>
    </Box>
  )
}

export default WeatherInsights
