
const API_BASE_URL = 'http://127.0.0.1:8000'

export async function getSoilData(latitude, longitude) {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/soil/?latitude=${latitude}&longitude=${longitude}`
  )

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.detail || 'Unable to fetch soil data.')
  }

  return data
}
