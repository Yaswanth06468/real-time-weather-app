import { useEffect, useId, useRef, useState } from 'react'
import Autocomplete from '@mui/material/Autocomplete'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import InputAdornment from '@mui/material/InputAdornment'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'

import { formatCoordinates } from '../utils/weatherUtils.js'

const MIN_QUERY_LENGTH = 2
const SUGGEST_DEBOUNCE_MS = 350

/**
 * Reusable controlled location search form built with Material UI Autocomplete.
 * Supports optional live geocoding suggestions (via onSuggest) and direct coordinate
 * selection (via onSelectLocation), while staying fully functional with only onSearch.
 */
function SearchBox({
  onSearch,
  onSuggest,
  onSelectLocation,
  id,
  label = 'Location',
  placeholder = 'City, town, village, or district (e.g., Araku, Hallstatt, London)',
  buttonText = 'Search',
  isLoading = false,
}) {
  const generatedId = useId()
  const fieldId = id ?? generatedId

  const [query, setQuery] = useState('')
  const [error, setError] = useState('')
  const [options, setOptions] = useState([])
  const [isSuggesting, setIsSuggesting] = useState(false)
  const [suggestError, setSuggestError] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)

  const suggestAbortRef = useRef(null)
  const debounceTimerRef = useRef(null)

  const trimmedQuery = query.trim()
  const isTooShort = trimmedQuery.length > 0 && trimmedQuery.length < MIN_QUERY_LENGTH
  const hasAutocomplete = typeof onSuggest === 'function'

  const cancelPendingSuggest = () => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current)
      debounceTimerRef.current = null
    }
    suggestAbortRef.current?.abort()
    suggestAbortRef.current = null
  }

  // Cleanup any in-flight autocomplete request on unmount.
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current)
      }
      suggestAbortRef.current?.abort()
    }
  }, [])

  // Debounced geocoding suggestions while the user types (state updates happen asynchronously).
  useEffect(() => {
    if (!hasAutocomplete || isLoading || trimmedQuery.length < MIN_QUERY_LENGTH) {
      return undefined
    }

    const controller = new AbortController()
    const timerId = setTimeout(async () => {
      suggestAbortRef.current?.abort()
      suggestAbortRef.current = controller
      setIsSuggesting(true)
      setSuggestError('')

      try {
        const results = await onSuggest(trimmedQuery, { signal: controller.signal })
        if (suggestAbortRef.current === controller) {
          setOptions(Array.isArray(results) ? results : [])
        }
      } catch (err) {
        if (err?.name === 'AbortError') {
          return
        }
        if (suggestAbortRef.current === controller) {
          setOptions([])
          setSuggestError(err?.message || 'Unable to load location suggestions.')
        }
      } finally {
        if (suggestAbortRef.current === controller) {
          setIsSuggesting(false)
        }
      }
    }, SUGGEST_DEBOUNCE_MS)

    debounceTimerRef.current = timerId

    return () => {
      clearTimeout(timerId)
      controller.abort()
    }
  }, [hasAutocomplete, isLoading, onSuggest, trimmedQuery])

  const resetInput = () => {
    cancelPendingSuggest()
    setQuery('')
    setError('')
    setOptions([])
    setIsSuggesting(false)
    setSuggestError('')
    setMenuOpen(false)
  }

  const handleInputChange = (_event, nextValue, reason) => {
    if (reason === 'reset') {
      return
    }

    const safeValue = typeof nextValue === 'string' ? nextValue : ''
    setQuery(safeValue)

    if (error) {
      setError('')
    }

    const nextTrimmed = safeValue.trim()
    if (!hasAutocomplete || nextTrimmed.length < MIN_QUERY_LENGTH) {
      cancelPendingSuggest()
      setOptions([])
      setIsSuggesting(false)
      setSuggestError('')
      setMenuOpen(false)
    } else if (reason === 'input') {
      setSuggestError('')
      setMenuOpen(true)
    }
  }

  const handleOptionChange = (_event, value, reason) => {
    if (reason === 'selectOption' && value && typeof value === 'object') {
      resetInput()
      if (typeof onSelectLocation === 'function') {
        onSelectLocation(value)
      } else if (typeof onSearch === 'function') {
        const fallbackQuery = [value.name, value.state, value.country]
          .filter(Boolean)
          .join(', ')
        onSearch(fallbackQuery)
      }
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!trimmedQuery) {
      setError('Please enter a location name.')
      return
    }

    if (trimmedQuery.length < MIN_QUERY_LENGTH) {
      setError(`Please enter at least ${MIN_QUERY_LENGTH} characters.`)
      return
    }

    const submittedQuery = trimmedQuery
    resetInput()
    if (typeof onSearch === 'function') {
      onSearch(submittedQuery)
    }
  }

  const helperText =
    error ||
    (isTooShort
      ? `Please enter at least ${MIN_QUERY_LENGTH} characters.`
      : 'Type a city, town, village, or district — pick a suggestion or press Search.')

  const noOptionsText = isSuggesting
    ? 'Searching worldwide locations...'
    : suggestError
      ? suggestError
      : 'No matching places found — try adding a region or country code.'

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate sx={{ width: '100%' }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        sx={{ alignItems: { xs: 'stretch', sm: 'flex-start' } }}
      >
        <Autocomplete
          id={fieldId}
          freeSolo
          fullWidth
          disabled={isLoading}
          options={options}
          open={hasAutocomplete && menuOpen && trimmedQuery.length >= MIN_QUERY_LENGTH}
          onOpen={() => {
            if (hasAutocomplete && trimmedQuery.length >= MIN_QUERY_LENGTH) {
              setMenuOpen(true)
            }
          }}
          onClose={() => setMenuOpen(false)}
          inputValue={query}
          onInputChange={handleInputChange}
          onChange={handleOptionChange}
          filterOptions={(items) => items}
          loading={isSuggesting}
          noOptionsText={noOptionsText}
          getOptionLabel={(option) =>
            typeof option === 'string'
              ? option
              : [option.name, option.state, option.country].filter(Boolean).join(', ')
          }
          isOptionEqualToValue={(option, value) => option?.id === value?.id}
          renderOption={(props, option) => {
            const { key, ...optionProps } = props
            const regionLabel = [option.state, option.country].filter(Boolean).join(', ')
            const coordsLabel = formatCoordinates({ lat: option.lat, lon: option.lon })

            return (
              <Box
                component="li"
                key={option.id ?? key}
                {...optionProps}
                sx={{
                  py: '10px !important',
                  px: '14px !important',
                  borderBottom: '1px solid #F1F5F9',
                  '&:last-of-type': { borderBottom: 'none' },
                }}
              >
                <Stack
                  direction="row"
                  spacing={1.25}
                  sx={{ width: '100%', alignItems: 'center' }}
                >
                  <LocationOnOutlinedIcon
                    fontSize="small"
                    sx={{ color: 'primary.main', flexShrink: 0 }}
                  />
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography
                      variant="body2"
                      sx={{ fontWeight: 600, color: 'text.primary' }}
                    >
                      {option.name}
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{ color: 'text.secondary', display: 'block' }}
                    >
                      {[regionLabel, coordsLabel].filter(Boolean).join(' · ')}
                    </Typography>
                  </Box>
                </Stack>
              </Box>
            )
          }}
          renderInput={(params) => (
            <TextField
              {...params}
              name="city"
              label={label}
              placeholder={placeholder}
              error={Boolean(error)}
              helperText={helperText}
              autoComplete="off"
              variant="outlined"
              slotProps={{
                ...params.slotProps,
                input: {
                  ...params.slotProps.input,
                  startAdornment: (
                    <InputAdornment position="start">
                      <LocationOnOutlinedIcon
                        sx={{ color: error ? 'error.main' : 'primary.main' }}
                      />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <>
                      {isSuggesting ? (
                        <CircularProgress color="primary" size={18} sx={{ mr: 0.5 }} />
                      ) : null}
                      {params.slotProps.input.endAdornment}
                    </>
                  ),
                },
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  bgcolor: '#FFFFFF',
                  borderRadius: 3,
                  transition: 'box-shadow 180ms ease, border-color 180ms ease',
                  '&:hover fieldset': {
                    borderColor: 'primary.light',
                  },
                  '&.Mui-focused': {
                    boxShadow: '0 0 0 3px rgba(21, 101, 192, 0.12)',
                  },
                  '&.Mui-error.Mui-focused': {
                    boxShadow: '0 0 0 3px rgba(211, 47, 47, 0.12)',
                  },
                },
              }}
            />
          )}
        />

        <Button
          type="submit"
          variant="contained"
          size="large"
          disabled={isLoading}
          startIcon={<SearchRoundedIcon />}
          sx={{
            minWidth: { xs: '100%', sm: 138 },
            height: 56,
            borderRadius: 3,
            px: 3,
            whiteSpace: 'nowrap',
            flexShrink: 0,
            background: 'linear-gradient(135deg, #1E88E5 0%, #1565C0 100%)',
            boxShadow: '0 8px 20px -8px rgba(21, 101, 192, 0.55)',
            transition: 'transform 160ms ease, box-shadow 160ms ease',
            '&:hover': {
              background: 'linear-gradient(135deg, #1976D2 0%, #0D47A1 100%)',
              transform: 'translateY(-1px)',
              boxShadow: '0 12px 24px -8px rgba(13, 71, 161, 0.6)',
            },
            '&:active': {
              transform: 'translateY(0)',
            },
          }}
        >
          {isLoading ? 'Searching...' : buttonText}
        </Button>
      </Stack>
    </Box>
  )
}

export default SearchBox
