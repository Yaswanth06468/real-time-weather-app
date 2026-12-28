import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

/**
 * Reusable status card demonstrating props, Material UI theming,
 * and subtle hover/entrance animations.
 */
function SetupStatusCard({
  icon,
  title,
  description,
  statusLabel,
  statusTone = 'success',
  delayMs = 0,
}) {
  const isReady = statusTone === 'success'

  return (
    <Card
      className="fade-slide-up"
      sx={{
        height: '100%',
        animationDelay: `${delayMs}ms`,
        bgcolor: 'background.paper',
        '&:hover': {
          transform: 'translateY(-3px)',
          borderColor: '#90CAF9',
          boxShadow: '0 14px 30px -14px rgba(21, 101, 192, 0.25)',
        },
      }}
    >
      <CardContent sx={{ p: { xs: 2.5, sm: 3 }, height: '100%' }}>
        <Stack spacing={2} sx={{ height: '100%' }}>
          <Stack
            direction="row"
            spacing={1.5}
            sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}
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
              {icon}
            </Box>
            <Chip
              label={statusLabel}
              size="small"
              sx={{
                bgcolor: isReady ? 'rgba(15, 118, 110, 0.1)' : 'rgba(180, 83, 9, 0.1)',
                color: isReady ? 'success.main' : 'warning.main',
                fontSize: '0.75rem',
              }}
            />
          </Stack>

          <Box>
            <Typography
              variant="h6"
              component="h2"
              sx={{ fontSize: '1.05rem', mb: 0.75, color: 'text.primary' }}
            >
              {title}
            </Typography>
            <Typography
              variant="body2"
              sx={{ color: 'text.secondary', lineHeight: 1.6 }}
            >
              {description}
            </Typography>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  )
}

export default SetupStatusCard
