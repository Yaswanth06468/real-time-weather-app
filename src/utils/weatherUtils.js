import AcUnitRoundedIcon from '@mui/icons-material/AcUnitRounded'
import CloudQueueRoundedIcon from '@mui/icons-material/CloudQueueRounded'
import DehazeRoundedIcon from '@mui/icons-material/DehazeRounded'
import GrainRoundedIcon from '@mui/icons-material/GrainRounded'
import SevereColdRoundedIcon from '@mui/icons-material/SevereColdRounded'
import ThunderstormRoundedIcon from '@mui/icons-material/ThunderstormRounded'
import WbCloudyRoundedIcon from '@mui/icons-material/WbCloudyRounded'
import WbSunnyRoundedIcon from '@mui/icons-material/WbSunnyRounded'

/**
 * Converts a Celsius temperature to Fahrenheit using F = (C × 9/5) + 32.
 */
export function celsiusToFahrenheit(celsius) {
  return (celsius * 9) / 5 + 32
}

/**
 * Converts a raw Celsius value to the requested display unit ('C' or 'F'),
 * rounding once at display time to avoid double-rounding discrepancies.
 */
export function convertTemperature(celsius, unit = 'C') {
  if (!Number.isFinite(celsius)) {
    return null
  }

  if (unit === 'F') {
    return Math.round(celsiusToFahrenheit(celsius))
  }

  return Math.round(celsius)
}

/**
 * Formats a Celsius temperature reading safely for display in °C or °F.
 * Uses Number.isFinite() so 0°C displays as "0°C" (and 32°F) instead of "--".
 */
export function formatTemperature(celsius, unit = 'C') {
  const converted = convertTemperature(celsius, unit)
  return Number.isFinite(converted) ? `${converted}°${unit}` : '--'
}

/**
 * Converts wind speed from m/s (OpenWeatherMap metric unit) to km/h (× 3.6),
 * rounding once to 1 decimal place to avoid double-rounding.
 */
export function msToKmh(speedMs) {
  if (!Number.isFinite(speedMs)) {
    return null
  }

  return Number((speedMs * 3.6).toFixed(1))
}

/**
 * Formats a wind speed given in m/s safely as "X km/h" (preserving valid 0 km/h).
 */
export function formatWindSpeed(speedMs) {
  const kmh = msToKmh(speedMs)
  return Number.isFinite(kmh) ? `${kmh} km/h` : '--'
}

/**
 * Returns true when the temperature in Celsius is at or below freezing (0°C).
 */
export function isFreezingTemperature(tempCelsius) {
  return Number.isFinite(tempCelsius) && tempCelsius <= 0
}

/**
 * Formats a UTC offset (in seconds) returned by OpenWeatherMap, e.g., 19800 -> "UTC+5:30".
 */
export function formatUtcOffset(offsetSeconds) {
  if (!Number.isFinite(offsetSeconds)) {
    return ''
  }

  if (offsetSeconds === 0) {
    return 'UTC+0'
  }

  const sign = offsetSeconds > 0 ? '+' : '-'
  const absMinutes = Math.round(Math.abs(offsetSeconds) / 60)
  const hours = Math.floor(absMinutes / 60)
  const minutes = absMinutes % 60

  return minutes === 0
    ? `UTC${sign}${hours}`
    : `UTC${sign}${hours}:${String(minutes).padStart(2, '0')}`
}

/**
 * Formats OpenWeatherMap's observation timestamp (dt, Unix seconds) in the city's local timezone.
 * Shifts by timezoneOffsetSeconds and formats with timeZone: 'UTC' so the viewer's device timezone
 * never distorts the city's actual local observation time.
 */
export function formatObservationTime(dtSeconds, timezoneOffsetSeconds) {
  if (!Number.isFinite(dtSeconds)) {
    return ''
  }

  const hasOffset = Number.isFinite(timezoneOffsetSeconds)
  const offset = hasOffset ? timezoneOffsetSeconds : 0
  const date = new Date((dtSeconds + offset) * 1000)

  if (Number.isNaN(date.getTime())) {
    return ''
  }

  const formatted = date.toLocaleString('en-US', {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  })

  return hasOffset ? `${formatted} (${formatUtcOffset(offset)})` : `${formatted} UTC`
}

/**
 * Formats latitude/longitude coordinates concisely, e.g., "19.01°N, 72.85°E".
 */
export function formatCoordinates(coord) {
  if (!coord || !Number.isFinite(coord.lat) || !Number.isFinite(coord.lon)) {
    return ''
  }

  const latDir = coord.lat >= 0 ? 'N' : 'S'
  const lonDir = coord.lon >= 0 ? 'E' : 'W'
  return `${Math.abs(coord.lat).toFixed(2)}°${latDir}, ${Math.abs(coord.lon).toFixed(2)}°${lonDir}`
}

/**
 * Resolves the canonical condition bucket from OpenWeatherMap condition ID first,
 * falling back to conditionMain / description text when an ID is unavailable.
 */
function resolveConditionKey(conditionId, conditionMain = '', description = '') {
  if (Number.isFinite(conditionId)) {
    if (conditionId >= 200 && conditionId < 300) return 'thunderstorm'
    if (conditionId >= 300 && conditionId < 600) return 'rain'
    if (conditionId >= 600 && conditionId < 700) return 'snow'
    if (conditionId >= 700 && conditionId < 800) return 'mist'
    if (conditionId === 800) return 'sunny'
    if (conditionId > 800 && conditionId < 900) return 'cloudy'
  }

  const text = `${conditionMain} ${description}`.toLowerCase()
  if (text.includes('thunder') || text.includes('storm')) return 'thunderstorm'
  if (text.includes('snow') || text.includes('sleet') || text.includes('ice')) return 'snow'
  if (text.includes('rain') || text.includes('drizzle') || text.includes('shower')) return 'rain'
  if (
    text.includes('mist') ||
    text.includes('haze') ||
    text.includes('fog') ||
    text.includes('smoke') ||
    text.includes('dust') ||
    text.includes('sand') ||
    text.includes('ash') ||
    text.includes('squall') ||
    text.includes('tornado')
  ) {
    return 'mist'
  }
  if (text.includes('clear') || text.includes('sun')) return 'sunny'
  if (text.includes('cloud')) return 'cloudy'
  return 'default'
}

/**
 * Selects the dynamic icon, badge label, and color palette for the weather card.
 * Freezing temperatures (<= 0°C) always take priority over normal weather themes.
 */
export function getWeatherTheme(
  description = '',
  tempCelsius,
  conditionId = null,
  conditionMain = '',
) {
  if (isFreezingTemperature(tempCelsius)) {
    return {
      key: 'frost',
      label: 'Frost Alert',
      Icon: SevereColdRoundedIcon,
      isFreezing: true,
      isLightBanner: true,
      bannerBackground:
        'linear-gradient(135deg, #F0F9FF 0%, #BAE6FD 52%, #7DD3FC 100%)',
      textColor: '#0C4A6E',
      mutedTextColor: '#0369A1',
      iconColor: '#0284C7',
      badgeBg: 'rgba(255, 255, 255, 0.72)',
      badgeBorder: 'rgba(14, 165, 233, 0.35)',
      chipBg: 'rgba(255, 255, 255, 0.78)',
      chipBorder: 'rgba(2, 132, 199, 0.32)',
      cardBorder: '#7DD3FC',
      metricBg: '#F0F9FF',
      metricBorder: '#BAE6FD',
      metricHoverBorder: '#38BDF8',
      metricAccent: '#0369A1',
      metricIconBg: 'rgba(2, 132, 199, 0.14)',
    }
  }

  const conditionKey = resolveConditionKey(conditionId, conditionMain, description)

  if (conditionKey === 'thunderstorm') {
    return {
      key: 'thunderstorm',
      label: 'Thunderstorm',
      Icon: ThunderstormRoundedIcon,
      isFreezing: false,
      isLightBanner: false,
      bannerBackground:
        'linear-gradient(135deg, #0F172A 0%, #1E293B 45%, #312E81 100%)',
      textColor: '#FFFFFF',
      mutedTextColor: 'rgba(226, 232, 240, 0.92)',
      iconColor: '#FDE047',
      badgeBg: 'rgba(99, 102, 241, 0.28)',
      badgeBorder: 'rgba(165, 180, 252, 0.35)',
      chipBg: 'rgba(255, 255, 255, 0.16)',
      chipBorder: 'rgba(255, 255, 255, 0.28)',
      cardBorder: '#C7D2FE',
      metricBg: '#F5F7FF',
      metricBorder: '#DCE3F9',
      metricHoverBorder: '#818CF8',
      metricAccent: '#3730A3',
      metricIconBg: 'rgba(67, 56, 202, 0.1)',
    }
  }

  if (conditionKey === 'snow') {
    return {
      key: 'snow',
      label: 'Snowy',
      Icon: AcUnitRoundedIcon,
      isFreezing: false,
      isLightBanner: true,
      bannerBackground:
        'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 52%, #93C5FD 100%)',
      textColor: '#1E3A8A',
      mutedTextColor: '#1D4ED8',
      iconColor: '#0284C7',
      badgeBg: 'rgba(255, 255, 255, 0.72)',
      badgeBorder: 'rgba(59, 130, 246, 0.3)',
      chipBg: 'rgba(255, 255, 255, 0.78)',
      chipBorder: 'rgba(37, 99, 235, 0.28)',
      cardBorder: '#BFDBFE',
      metricBg: '#F5FAFF',
      metricBorder: '#DBEAFE',
      metricHoverBorder: '#60A5FA',
      metricAccent: '#1D4ED8',
      metricIconBg: 'rgba(37, 99, 235, 0.12)',
    }
  }

  if (conditionKey === 'rain') {
    return {
      key: 'rain',
      label: 'Rainy',
      Icon: GrainRoundedIcon,
      isFreezing: false,
      isLightBanner: false,
      bannerBackground:
        'linear-gradient(135deg, #0F172A 0%, #1E3A8A 55%, #0284C7 100%)',
      textColor: '#FFFFFF',
      mutedTextColor: 'rgba(224, 242, 254, 0.92)',
      iconColor: '#7DD3FC',
      badgeBg: 'rgba(56, 189, 248, 0.24)',
      badgeBorder: 'rgba(125, 211, 252, 0.32)',
      chipBg: 'rgba(255, 255, 255, 0.16)',
      chipBorder: 'rgba(255, 255, 255, 0.28)',
      cardBorder: '#BFDBFE',
      metricBg: '#F0F7FF',
      metricBorder: '#D6E8FD',
      metricHoverBorder: '#38BDF8',
      metricAccent: '#0369A1',
      metricIconBg: 'rgba(2, 132, 199, 0.12)',
    }
  }

  if (conditionKey === 'mist') {
    return {
      key: 'mist',
      label: 'Low Visibility',
      Icon: DehazeRoundedIcon,
      isFreezing: false,
      isLightBanner: false,
      bannerBackground:
        'linear-gradient(135deg, #334155 0%, #475569 52%, #64748B 100%)',
      textColor: '#FFFFFF',
      mutedTextColor: 'rgba(241, 245, 249, 0.9)',
      iconColor: '#E2E8F0',
      badgeBg: 'rgba(226, 232, 240, 0.2)',
      badgeBorder: 'rgba(226, 232, 240, 0.32)',
      chipBg: 'rgba(255, 255, 255, 0.16)',
      chipBorder: 'rgba(255, 255, 255, 0.28)',
      cardBorder: '#CBD5E1',
      metricBg: '#F8FAFC',
      metricBorder: '#E2E8F0',
      metricHoverBorder: '#94A3B8',
      metricAccent: '#334155',
      metricIconBg: 'rgba(71, 85, 105, 0.12)',
    }
  }

  if (conditionKey === 'sunny') {
    return {
      key: 'sunny',
      label: 'Sunny',
      Icon: WbSunnyRoundedIcon,
      isFreezing: false,
      isLightBanner: false,
      bannerBackground:
        'linear-gradient(135deg, #0369A1 0%, #0284C7 48%, #F59E0B 100%)',
      textColor: '#FFFFFF',
      mutedTextColor: 'rgba(255, 251, 235, 0.95)',
      iconColor: '#FEF08A',
      badgeBg: 'rgba(253, 224, 71, 0.26)',
      badgeBorder: 'rgba(254, 240, 138, 0.45)',
      chipBg: 'rgba(255, 255, 255, 0.2)',
      chipBorder: 'rgba(255, 255, 255, 0.34)',
      cardBorder: '#FDE68A',
      metricBg: '#FFFDF5',
      metricBorder: '#FDE68A',
      metricHoverBorder: '#F59E0B',
      metricAccent: '#B45309',
      metricIconBg: 'rgba(245, 158, 11, 0.14)',
    }
  }

  if (conditionKey === 'cloudy') {
    return {
      key: 'cloudy',
      label: 'Cloudy',
      Icon: WbCloudyRoundedIcon,
      isFreezing: false,
      isLightBanner: false,
      bannerBackground:
        'linear-gradient(135deg, #334155 0%, #3B5978 52%, #64748B 100%)',
      textColor: '#FFFFFF',
      mutedTextColor: 'rgba(241, 245, 249, 0.92)',
      iconColor: '#F1F5F9',
      badgeBg: 'rgba(241, 245, 249, 0.2)',
      badgeBorder: 'rgba(241, 245, 249, 0.32)',
      chipBg: 'rgba(255, 255, 255, 0.16)',
      chipBorder: 'rgba(255, 255, 255, 0.28)',
      cardBorder: '#CBD5E1',
      metricBg: '#F8FAFC',
      metricBorder: '#E2E8F0',
      metricHoverBorder: '#94A3B8',
      metricAccent: '#334155',
      metricIconBg: 'rgba(51, 65, 85, 0.1)',
    }
  }

  return {
    key: 'default',
    label: 'Current Weather',
    Icon: CloudQueueRoundedIcon,
    isFreezing: false,
    isLightBanner: false,
    bannerBackground:
      'linear-gradient(135deg, #0D47A1 0%, #1565C0 55%, #0288D1 100%)',
    textColor: '#FFFFFF',
    mutedTextColor: 'rgba(255, 255, 255, 0.92)',
    iconColor: '#FFFFFF',
    badgeBg: 'rgba(255, 255, 255, 0.2)',
    badgeBorder: 'rgba(255, 255, 255, 0.28)',
    chipBg: 'rgba(255, 255, 255, 0.18)',
    chipBorder: 'rgba(255, 255, 255, 0.28)',
    cardBorder: '#D5E4F5',
    metricBg: '#F6FAFF',
    metricBorder: '#E2ECF7',
    metricHoverBorder: '#90CAF9',
    metricAccent: '#1565C0',
    metricIconBg: 'rgba(21, 101, 192, 0.1)',
  }
}

/**
 * Generates concise, practical weather insights from the active city's readings.
 * Always derives thresholds from the original Celsius values so insights stay consistent
 * when switching between °C and °F.
 */
export function getWeatherInsights(weather, unit = 'C') {
  if (!weather || typeof weather !== 'object' || !weather.city) {
    return [
      {
        id: 'clothing',
        title: 'Dress for the Weather',
        badge: 'Comfort Guide',
        description:
          'Search any city to see clothing and outdoor comfort tips tailored to its live temperature.',
      },
      {
        id: 'humidity',
        title: 'Humidity & Air Feel',
        badge: 'Air Quality',
        description:
          'Humidity shapes how warm or crisp the air feels outdoors — ideal comfort sits between 35% and 60%.',
      },
      {
        id: 'wind',
        title: 'Wind Outlook',
        badge: 'Breeze Check',
        description:
          'Check live wind speeds in km/h before planning walks, cycling, or coastal travel.',
      },
      {
        id: 'sky',
        title: 'Sky & Daily Range',
        badge: 'Plan Ahead',
        description:
          'Compare daily minimum and maximum temperatures alongside rain, storm, or frost conditions.',
      },
    ]
  }

  const { temperature, tempMin, tempMax, humidity, windSpeed, description = '' } = weather
  const lowerDesc = String(description).toLowerCase()

  // 1. Clothing & temperature comfort
  let clothingBadge = 'Mild'
  let clothingDesc = 'Light, comfortable layers work well for most outdoor plans today.'
  if (Number.isFinite(temperature)) {
    if (temperature <= 0) {
      clothingBadge = 'Freezing'
      clothingDesc = 'Heavy winter coat, gloves, and warm layers are recommended for freezing air.'
    } else if (temperature <= 10) {
      clothingBadge = 'Chilly'
      clothingDesc = 'Pack a warm jacket or knit layer — temperatures stay cool outdoors.'
    } else if (temperature <= 20) {
      clothingBadge = 'Comfortable'
      clothingDesc = 'Pleasant mild weather. A light jacket or sweater is handy for shade or evening.'
    } else if (temperature <= 29) {
      clothingBadge = 'Warm'
      clothingDesc = 'Breathable cotton clothing and sunglasses will keep you comfortable outside.'
    } else {
      clothingBadge = 'Hot'
      clothingDesc = 'Wear light, airy fabrics, stay hydrated, and limit direct midday sun.'
    }
  }

  // 2. Humidity & air feel
  let humidityBadge = 'Unavailable'
  let humidityDesc = 'Humidity guidance will appear when humidity data is available.'
  if (Number.isFinite(humidity)) {
    if (humidity < 30) {
      humidityBadge = 'Dry Air'
      humidityDesc = `At ${humidity}%, the air feels crisp and dry — keep water handy.`
    } else if (humidity <= 60) {
      humidityBadge = 'Balanced'
      humidityDesc = `At ${humidity}%, humidity is right in the comfortable range for outdoor activities.`
    } else if (humidity <= 75) {
      humidityBadge = 'Humid'
      humidityDesc = `At ${humidity}%, moisture is noticeable and temperatures may feel slightly warmer.`
    } else {
      humidityBadge = 'Very Humid'
      humidityDesc = `At ${humidity}%, expect muggy conditions or damp air — breathable clothing helps.`
    }
  }

  // 3. Wind outlook (converted from raw m/s to km/h)
  let windBadge = 'Unavailable'
  let windDesc = 'Wind guidance will appear when wind speed data is available.'
  const windKmh = msToKmh(windSpeed)
  if (Number.isFinite(windKmh)) {
    if (windKmh < 7.2) {
      windBadge = 'Calm'
      windDesc = `Light air at ${windKmh} km/h with minimal breeze — great for relaxed outdoor plans.`
    } else if (windKmh < 21.6) {
      windBadge = 'Gentle Breeze'
      windDesc = `Steady breeze around ${windKmh} km/h keeps the air moving comfortably.`
    } else if (windKmh < 36) {
      windBadge = 'Breezy'
      windDesc = `Moderate winds at ${windKmh} km/h — secure loose items and consider a windbreaker.`
    } else {
      windBadge = 'Windy'
      windDesc = `Strong gusts around ${windKmh} km/h — take care when cycling or walking in open areas.`
    }
  }

  // 4. Sky condition & daily temperature range (diff matches rounded displayed unit readings)
  const displayMin = convertTemperature(tempMin, unit)
  const displayMax = convertTemperature(tempMax, unit)
  const hasRange = Number.isFinite(displayMin) && Number.isFinite(displayMax)
  const rangeDiff = hasRange ? Math.abs(displayMax - displayMin) : null
  const rangeText = hasRange
    ? `Daily spread of ${rangeDiff}°${unit} (${displayMin}°${unit} to ${displayMax}°${unit}).`
    : 'Daily range data is currently unavailable.'

  let skyBadge = 'Steady Sky'
  let skyAdvice = rangeText
  if (lowerDesc.includes('thunder') || lowerDesc.includes('storm')) {
    skyBadge = 'Storm Alert'
    skyAdvice = `Thunderstorms reported — stay indoors when possible. ${rangeText}`
  } else if (lowerDesc.includes('rain') || lowerDesc.includes('drizzle') || lowerDesc.includes('shower')) {
    skyBadge = 'Take Umbrella'
    skyAdvice = `Rain is in the forecast — carry an umbrella or waterproof layer. ${rangeText}`
  } else if (lowerDesc.includes('snow') || lowerDesc.includes('sleet') || isFreezingTemperature(temperature)) {
    skyBadge = 'Watch for Ice'
    skyAdvice = `Cold or snowy conditions — watch for slippery surfaces. ${rangeText}`
  } else if (
    lowerDesc.includes('mist') ||
    lowerDesc.includes('haze') ||
    lowerDesc.includes('fog') ||
    lowerDesc.includes('smoke') ||
    lowerDesc.includes('dust') ||
    lowerDesc.includes('sand') ||
    lowerDesc.includes('ash')
  ) {
    skyBadge = 'Low Visibility'
    skyAdvice = `Hazy or misty air can reduce visibility while driving. ${rangeText}`
  } else if (lowerDesc.includes('clear') || lowerDesc.includes('sun')) {
    skyBadge = 'Clear Sky'
    skyAdvice = `Bright, clear conditions ahead — sunscreen is useful outdoors. ${rangeText}`
  }

  return [
    {
      id: 'clothing',
      title: 'What to Wear',
      badge: clothingBadge,
      description: clothingDesc,
    },
    {
      id: 'humidity',
      title: 'Humidity & Comfort',
      badge: humidityBadge,
      description: humidityDesc,
    },
    {
      id: 'wind',
      title: 'Wind Outlook',
      badge: windBadge,
      description: windDesc,
    },
    {
      id: 'sky',
      title: 'Sky & Daily Range',
      badge: skyBadge,
      description: skyAdvice,
    },
  ]
}
