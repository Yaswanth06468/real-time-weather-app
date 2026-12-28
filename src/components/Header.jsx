import AppBar from '@mui/material/AppBar'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Container from '@mui/material/Container'
import Stack from '@mui/material/Stack'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import CloudQueueRoundedIcon from '@mui/icons-material/CloudQueueRounded'

/**
 * Reusable top navigation bar for the weather dashboard.
 */
function Header({ stageLabel }) {
  return (
    <AppBar position="sticky" elevation={0}>
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ py: 1, justifyContent: 'space-between', gap: 2 }}>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <Box
              sx={{
                width: 42,
                height: 42,
                borderRadius: 3,
                display: 'grid',
                placeItems: 'center',
                background: 'linear-gradient(135deg, #1E88E5 0%, #0D47A1 100%)',
                color: '#FFFFFF',
                boxShadow: '0 8px 18px -6px rgba(21, 101, 192, 0.5)',
                flexShrink: 0,
              }}
            >
              <CloudQueueRoundedIcon />
            </Box>
            <Box>
              <Typography
                variant="subtitle1"
                component="div"
                sx={{ fontWeight: 700, lineHeight: 1.2, color: 'text.primary' }}
              >
                Real-Time Weather
              </Typography>
              <Typography
                variant="caption"
                sx={{ color: 'text.secondary', display: 'block', lineHeight: 1.25 }}
              >
                Live Forecasts &amp; Conditions
              </Typography>
            </Box>
          </Stack>

          {stageLabel && (
            <Chip
              label={stageLabel}
              size="small"
              color="primary"
              variant="outlined"
              sx={{
                display: { xs: 'none', sm: 'inline-flex' },
                bgcolor: 'rgba(21, 101, 192, 0.06)',
                borderColor: 'rgba(21, 101, 192, 0.25)',
              }}
            />
          )}
        </Toolbar>
      </Container>
    </AppBar>
  )
}

export default Header
