import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Switch from '@mui/material/Switch'
import Typography from '@mui/material/Typography'

/**
 * Reusable Celsius (°C) / Fahrenheit (°F) toggle switch.
 * Controlled via props so App.jsx remains the single source of truth for unit state.
 */
function UnitToggle({ unit = 'C', onChange }) {
  const isFahrenheit = unit === 'F'

  const handleToggle = (event) => {
    if (typeof onChange === 'function') {
      onChange(event.target.checked ? 'F' : 'C')
    }
  }

  const handleSelect = (nextUnit) => {
    if (typeof onChange === 'function' && unit !== nextUnit) {
      onChange(nextUnit)
    }
  }

  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        px: 1.5,
        py: 0.25,
        borderRadius: 999,
        bgcolor: 'rgba(255, 255, 255, 0.9)',
        border: '1px solid #DCE8F6',
        boxShadow: '0 2px 8px -4px rgba(15, 23, 42, 0.12)',
      }}
    >
      <Stack direction="row" spacing={0.25} sx={{ alignItems: 'center' }}>
        <Typography
          component="button"
          type="button"
          variant="body2"
          onClick={() => handleSelect('C')}
          sx={{
            border: 'none',
            background: 'none',
            cursor: 'pointer',
            p: 0.5,
            fontFamily: 'inherit',
            fontWeight: isFahrenheit ? 500 : 700,
            color: isFahrenheit ? 'text.secondary' : 'primary.main',
          }}
        >
          °C
        </Typography>

        <Switch
          checked={isFahrenheit}
          onChange={handleToggle}
          size="small"
          color="primary"
          slotProps={{
            input: {
              'aria-label': 'Toggle temperature unit between Celsius and Fahrenheit',
            },
          }}
        />

        <Typography
          component="button"
          type="button"
          variant="body2"
          onClick={() => handleSelect('F')}
          sx={{
            border: 'none',
            background: 'none',
            cursor: 'pointer',
            p: 0.5,
            fontFamily: 'inherit',
            fontWeight: isFahrenheit ? 700 : 500,
            color: isFahrenheit ? 'primary.main' : 'text.secondary',
          }}
        >
          °F
        </Typography>
      </Stack>
    </Box>
  )
}

export default UnitToggle
