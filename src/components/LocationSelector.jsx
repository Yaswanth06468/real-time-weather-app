import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined'

import { formatCoordinates } from '../utils/weatherUtils.js'

/**
 * Displays matching geocoded locations when a search returns multiple places
 * with similar names, letting the user choose the exact region and country.
 */
function LocationSelector({ query, locations, onSelect, onDismiss, isLoading = false }) {
  if (!Array.isArray(locations) || locations.length === 0) {
    return null
  }

  return (
    <Card className="fade-slide-up" sx={{ mb: 3, bgcolor: 'background.paper' }}>
      <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
        <Stack spacing={2}>
          <Stack
            direction="row"
            spacing={1.5}
            sx={{ alignItems: 'flex-start', justifyContent: 'space-between' }}
          >
            <Box>
              <Typography variant="h6" component="h2" sx={{ mb: 0.25 }}>
                Select a Location
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Multiple places matched <strong>“{query}”</strong>. Choose the
                exact region and country below:
              </Typography>
            </Box>

            {typeof onDismiss === 'function' && (
              <IconButton
                size="small"
                aria-label="Dismiss location suggestions"
                onClick={onDismiss}
              >
                <CloseRoundedIcon fontSize="small" />
              </IconButton>
            )}
          </Stack>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
              gap: 1.5,
            }}
          >
            {locations.map((loc) => {
              const regionLabel = [loc.state, loc.country].filter(Boolean).join(', ')
              const coordsLabel = formatCoordinates({ lat: loc.lat, lon: loc.lon })

              return (
                <ButtonBase
                  key={loc.id}
                  disabled={isLoading}
                  onClick={() => onSelect(loc)}
                  sx={{
                    width: '100%',
                    textAlign: 'left',
                    p: 2,
                    borderRadius: 3.5,
                    bgcolor: '#F8FBFF',
                    border: '1px solid #DCE8F6',
                    justifyContent: 'flex-start',
                    transition: 'transform 160ms ease, border-color 180ms ease, background-color 180ms ease',
                    '&:hover': {
                      bgcolor: '#EFF6FF',
                      borderColor: '#60A5FA',
                      transform: 'translateY(-1px)',
                    },
                  }}
                >
                  <Stack
                    direction="row"
                    spacing={1.5}
                    sx={{ width: '100%', alignItems: 'center' }}
                  >
                    <Box
                      sx={{
                        width: 38,
                        height: 38,
                        borderRadius: 2.5,
                        display: 'grid',
                        placeItems: 'center',
                        bgcolor: 'rgba(21, 101, 192, 0.1)',
                        color: 'primary.main',
                        flexShrink: 0,
                      }}
                    >
                      <LocationOnOutlinedIcon fontSize="small" />
                    </Box>

                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Typography
                        variant="subtitle2"
                        sx={{
                          color: 'text.primary',
                          fontWeight: 700,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {loc.name}
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{ color: 'text.secondary', display: 'block' }}
                      >
                        {[regionLabel, coordsLabel].filter(Boolean).join(' · ')}
                      </Typography>
                    </Box>

                    {loc.country && (
                      <Chip
                        label={loc.country}
                        size="small"
                        variant="outlined"
                        sx={{
                          flexShrink: 0,
                          borderColor: '#BFD7F2',
                          color: 'primary.dark',
                          bgcolor: '#FFFFFF',
                        }}
                      />
                    )}
                  </Stack>
                </ButtonBase>
              )
            })}
          </Box>
        </Stack>
      </CardContent>
    </Card>
  )
}

export default LocationSelector
