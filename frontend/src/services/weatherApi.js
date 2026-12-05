const API_BASE_URL = 'http://127.0.0.1:8000'

export async function getWeather(city) {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/weather/?city=${encodeURIComponent(city)}`
  )

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.detail || 'Unable to fetch weather data.')
  }

  return data
}