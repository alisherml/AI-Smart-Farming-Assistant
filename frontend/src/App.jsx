
import { useState, useEffect } from 'react'
import { analyzeDisease } from './services/diseaseApi'
import { getWeather } from './services/weatherApi'
import { getSoilData } from './services/soilApi'
import Chatbot from './components/Chatbot'

const navigation = [
  { icon: '🏠', label: 'Dashboard' },
  { icon: '🔬', label: 'Disease Detection' },
  { icon: '🌦️', label: 'Weather' },
  { icon: '🌱', label: 'Soil Intelligence' },
  { icon: '🤖', label: 'AI Farming Chat' },
]

const supportedCrops = [
  '🍎 Apple',
  '🍓 Strawberry',
  '🌽 Corn',
  '🍅 Tomato',
  '🥔 Potato',
  '🍇 Grape',
  '🍑 Peach',
  '🌶️ Pepper',
  '🍒 Cherry',
  '🫐 Blueberry',
  '🍊 Orange',
  '🌱 Other supported crop varieties',
]

function getForecastDays(weather) {
  const forecast = weather?.forecast

  if (Array.isArray(forecast)) return forecast
  if (Array.isArray(forecast?.daily)) return forecast.daily

  if (Array.isArray(forecast?.time)) {
    return forecast.time.map((date, index) => ({
      date,
      max_temp: forecast.temperature_2m_max?.[index],
      min_temp: forecast.temperature_2m_min?.[index],
      precipitation_probability:
        forecast.precipitation_probability_max?.[index],
      precipitation: forecast.precipitation_sum?.[index],
      sunrise: forecast.sunrise?.[index],
      sunset: forecast.sunset?.[index],
    }))
  }

  return []
}

function formatDay(date) {
  if (!date) return '—'

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) return date

  return parsedDate.toLocaleDateString('en', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
}

function soilValue(item) {
  if (!item || item.value === null || item.value === undefined) {
    return 'Unavailable'
  }

  return `${item.value} ${item.unit || ''}`.trim()
}

function App() {
  const [activePage, setActivePage] = useState('Dashboard')

  const [image, setImage] = useState(null)
  const [selectedFile, setSelectedFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  const [weather, setWeather] = useState(null)
  const [weatherLoading, setWeatherLoading] = useState(false)
  const [weatherError, setWeatherError] = useState('')
  const [city, setCity] = useState('Lahore')

  const [soil, setSoil] = useState(null)
  const [soilLoading, setSoilLoading] = useState(false)
  const [soilError, setSoilError] = useState('')
  const [latitude, setLatitude] = useState('31.558')
  const [longitude, setLongitude] = useState('74.35071')

  async function loadWeather() {
    const searchedCity = city.trim()

    if (!searchedCity) {
      setWeatherError('Please enter a city name.')
      return
    }

    try {
      setWeatherLoading(true)
      setWeatherError('')

      const data = await getWeather(searchedCity)

      if (data.success === false) {
        throw new Error(data.message || 'Unable to fetch weather data.')
      }

      setWeather(data)
    } catch (err) {
      setWeatherError(err.message || 'Unable to fetch weather data.')
      setWeather(null)
    } finally {
      setWeatherLoading(false)
    }
  }

  async function loadSoil() {
    const lat = Number(latitude)
    const lon = Number(longitude)

    if (
      latitude.trim() === '' ||
      longitude.trim() === '' ||
      !Number.isFinite(lat) ||
      !Number.isFinite(lon) ||
      lat < -90 ||
      lat > 90 ||
      lon < -180 ||
      lon > 180
    ) {
      setSoilError('Enter valid latitude and longitude values.')
      return
    }

    try {
      setSoilLoading(true)
      setSoilError('')

      const data = await getSoilData(lat, lon)

      if (data.success === false) {
        throw new Error(data.message || 'Unable to fetch soil data.')
      }

      setSoil(data)
    } catch (err) {
      setSoilError(err.message || 'Unable to fetch soil data.')
      setSoil(null)
    } finally {
      setSoilLoading(false)
    }
  }

  useEffect(() => {
    if (activePage === 'Weather') loadWeather()
    if (activePage === 'Soil Intelligence') loadSoil()

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePage])

  function handleImageUpload(event) {
    const file = event.target.files?.[0]

    if (!file) return

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid crop image.')
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('Image size must be less than 10 MB.')
      return
    }

    if (image) URL.revokeObjectURL(image)

    setImage(URL.createObjectURL(file))
    setSelectedFile(file)
    setResult(null)
    setError('')
  }

  async function handleAnalyze() {
    if (!selectedFile) {
      setError('Please select a crop image first.')
      return
    }

    try {
      setLoading(true)
      setError('')
      setResult(null)

      const data = await analyzeDisease(selectedFile)

      if (data.success) {
        setResult(data)
      } else {
        setError(data.message || 'Image analysis failed.')
      }
    } catch (err) {
      setError(err.message || 'Unable to connect to the AI server.')
    } finally {
      setLoading(false)
    }
  }

  function handleRemoveImage() {
    if (image) URL.revokeObjectURL(image)

    setImage(null)
    setSelectedFile(null)
    setResult(null)
    setError('')
  }

  const currentWeather = weather?.current || {}
  const location = weather?.location || {}
  const forecastDays = getForecastDays(weather)

  const temperature =
    currentWeather.temperature ??
    currentWeather.temperature_2m ??
    currentWeather.temp

  const feelsLike =
    currentWeather.feels_like ??
    currentWeather.apparent_temperature

  const humidity =
    currentWeather.humidity ??
    currentWeather.relative_humidity_2m

  const rainfall =
    currentWeather.precipitation ??
    currentWeather.rain ??
    currentWeather.precipitation_sum

  const windSpeed =
    currentWeather.wind_speed ??
    currentWeather.wind_speed_10m

  const weatherDescription =
    currentWeather.description || 'Current conditions'

  const soilData = soil?.soil_data || {}
  const soilPH = soilData.ph
  const soilNitrogen = soilData.nitrogen
  const soilOrganicCarbon = soilData.organic_carbon

  const prediction =
    result?.prediction?.class_name?.replaceAll('_', ' ') || ''

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 md:flex">

      {/* Sidebar */}
      <aside className="w-full border-b border-slate-200 bg-white p-5 md:min-h-screen md:w-64 md:border-b-0 md:border-r">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-100 text-2xl">
            🌱
          </div>

          <div>
            <h1 className="font-bold text-green-800">
              Smart Farming
            </h1>
            <p className="text-xs text-slate-500">
              AI Agriculture Platform
            </p>
          </div>
        </div>

        <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
          Workspace
        </p>

        <nav className="flex gap-2 overflow-x-auto md:flex-col">
          {navigation.map((item) => (
            <button
              key={item.label}
              onClick={() => setActivePage(item.label)}
              className={`flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-left text-sm transition ${
                activePage === item.label
                  ? 'bg-green-100 font-semibold text-green-800'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="mt-8 hidden rounded-2xl bg-gradient-to-br from-green-50 to-emerald-100 p-4 md:block">
          <p className="font-semibold text-green-800">
            Grow smarter 🌾
          </p>
          <p className="mt-2 text-xs leading-5 text-slate-600">
            Turn crop, weather, and soil insights into better farming decisions.
          </p>
        </div>
      </aside>

      {/* Main content */}
      <main className="min-w-0 flex-1 p-5 md:p-8">

        {/* Header */}
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-green-700">
              AI SMART FARMING ASSISTANT
            </p>

            <h2 className="mt-1 text-2xl font-bold text-slate-900 md:text-3xl">
              {activePage}
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Your intelligent agriculture workspace.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-full border border-green-200 bg-green-50 px-4 py-2 text-xs font-semibold text-green-800">
              ● AI Platform
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-green-700 font-bold text-white">
              🌱
            </div>
          </div>
        </header>

        {/* Dashboard */}
        {activePage === 'Dashboard' && (
          <>
            <section className="mb-7 overflow-hidden rounded-3xl bg-gradient-to-br from-green-900 via-green-800 to-emerald-600 p-6 text-white shadow-lg md:p-9">
              <div className="flex flex-wrap items-center justify-between gap-6">
                <div className="max-w-2xl">
                  <p className="text-xs font-bold tracking-widest text-green-200">
                    WELCOME TO YOUR SMART FARM
                  </p>

                  <h3 className="mt-4 text-3xl font-bold leading-tight md:text-4xl">
                    Grow healthier crops.
                    <br />
                    Make smarter decisions.
                  </h3>

                  <p className="mt-4 max-w-xl text-sm leading-6 text-green-100">
                    Detect crop diseases, explore local weather, understand
                    soil conditions, and get expert agricultural guidance
                    from your AI farming assistant.
                  </p>

                  <button
                    onClick={() => setActivePage('Disease Detection')}
                    className="mt-6 rounded-xl bg-white px-6 py-3 text-sm font-bold text-green-900 transition hover:bg-green-50"
                  >
                    Start Crop Analysis →
                  </button>
                </div>

                <div className="hidden text-8xl opacity-90 lg:block">
                  🌾
                </div>
              </div>
            </section>

            <section className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {[
                {
                  icon: '🌿',
                  title: 'Crop Health',
                  value: result ? 'Analyzed' : 'Ready to analyze',
                  note: result ? prediction : 'AI-powered disease detection',
                  color: 'bg-green-50',
                },
                {
                  icon: '🌦️',
                  title: 'Weather Intelligence',
                  value:
                    temperature !== undefined
                      ? `${temperature}°C`
                      : 'Awaiting data',
                  note: weather ? location.name || city : 'Live weather insights',
                  color: 'bg-blue-50',
                },
                {
                  icon: '🧪',
                  title: 'Soil Intelligence',
                  value: soil ? 'Data available' : 'Ready to explore',
                  note: soil ? `Soil pH: ${soilValue(soilPH)}` : 'SoilGrids estimates',
                  color: 'bg-amber-50',
                },
              ].map((stat) => (
                <div
                  key={stat.title}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-500">
                      {stat.title}
                    </p>
                    <span className={`rounded-xl p-3 text-2xl ${stat.color}`}>
                      {stat.icon}
                    </span>
                  </div>

                  <h3 className="mt-5 text-xl font-bold text-slate-800">
                    {stat.value}
                  </h3>

                  <p className="mt-2 text-xs text-slate-500">
                    {stat.note}
                  </p>
                </div>
              ))}
            </section>

            <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">

              {/* Disease card */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-bold">
                  🔬 Crop Disease Detection
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Early crop diagnosis can help you protect your harvest.
                  Upload a clear leaf image and let our AI model analyze
                  its visible condition.
                </p>

                <div className="mt-5 rounded-2xl bg-green-50 p-5">
                  <p className="font-semibold text-green-900">
                    Supported crop categories
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {supportedCrops.slice(0, 9).map((crop) => (
                      <span
                        key={crop}
                        className="rounded-full border border-green-200 bg-white px-3 py-2 text-xs font-medium text-green-800"
                      >
                        {crop}
                      </span>
                    ))}
                  </div>

                  <p className="mt-3 text-xs leading-5 text-slate-500">
                    Your trained model recognizes 38 crop health and disease
                    classes. The crop names shown are examples of supported
                    categories.
                  </p>
                </div>

                <button
                  onClick={() => setActivePage('Disease Detection')}
                  className="mt-5 w-full rounded-xl bg-green-700 px-4 py-3 font-semibold text-white transition hover:bg-green-800"
                >
                  Open Disease Detection →
                </button>
              </div>

              {/* Weather summary */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-bold">
                  🌦️ Weather Intelligence
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  Understand the weather around your farm.
                </p>

                <div className="mt-5 rounded-2xl bg-gradient-to-br from-blue-50 to-sky-100 p-5">
                  <p className="font-semibold text-slate-800">
                    {weather ? location.name || city : 'Farm Weather'}
                  </p>

                  <p className="mt-3 text-4xl font-bold text-slate-800">
                    {temperature !== undefined ? `${temperature}°C` : '--'}
                  </p>

                  <p className="mt-2 text-sm text-slate-500">
                    {weather
                      ? weatherDescription
                      : 'Search your city to load weather information.'}
                  </p>
                </div>

                <button
                  onClick={() => setActivePage('Weather')}
                  className="mt-5 w-full rounded-xl bg-green-700 px-4 py-3 font-semibold text-white hover:bg-green-800"
                >
                  Explore Weather →
                </button>
              </div>

              {/* Soil summary */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-bold">
                  🧪 Soil Intelligence
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  Explore estimated soil properties for your farm.
                </p>

                <div className="mt-5 space-y-3">
                  {[
                    { label: 'Soil pH', value: soilValue(soilPH) },
                    { label: 'Total Nitrogen', value: soilValue(soilNitrogen) },
                    { label: 'Organic Carbon', value: soilValue(soilOrganicCarbon) },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between rounded-xl bg-slate-50 p-4"
                    >
                      <span className="text-sm font-medium">
                        {item.label}
                      </span>
                      <span className="text-sm text-slate-600">
                        {soil ? item.value : 'Not loaded'}
                      </span>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => setActivePage('Soil Intelligence')}
                  className="mt-5 w-full rounded-xl bg-green-700 px-4 py-3 font-semibold text-white hover:bg-green-800"
                >
                  Explore Soil Data →
                </button>
              </div>

              {/* Chatbot summary */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-bold">
                  🤖 AgriMind AI Assistant
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Your intelligent agricultural companion. Ask questions
                  about crop diseases, irrigation, nutrients, soil
                  management, and farming practices.
                </p>

                <div className="mt-5 rounded-2xl bg-purple-50 p-5">
                  <span className="text-3xl">💬</span>

                  <h4 className="mt-3 font-semibold text-slate-800">
                    Your farming questions deserve smart answers.
                  </h4>

                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    Get AI guidance supported by agricultural knowledge
                    retrieval and your current conversation.
                  </p>
                </div>

                <button
                  onClick={() => setActivePage('AI Farming Chat')}
                  className="mt-5 w-full rounded-xl bg-green-700 px-4 py-3 font-semibold text-white hover:bg-green-800"
                >
                  Chat with AgriMind AI →
                </button>
              </div>
            </section>
          </>
        )}

        {/* Disease Detection page */}
        {activePage === 'Disease Detection' && (
          <section className="space-y-6">
            <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-green-900 to-emerald-600 p-6 text-white md:p-8">
              <p className="text-xs font-bold tracking-widest text-green-200">
                AI-POWERED CROP HEALTH
              </p>

              <h3 className="mt-3 text-2xl font-bold md:text-3xl">
                Give your crops a healthier future.
              </h3>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-green-100">
                Upload a clear image of a crop leaf. Our EfficientNet-B0
                model will examine the image and predict the most likely
                crop health class among its 38 trained categories.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-bold">
                📸 Upload Crop Image
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                For best results, use a well-lit photo showing a clear leaf
                without excessive background or blur.
              </p>

              <label className="mt-6 flex min-h-64 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-green-300 bg-green-50 p-5 text-center transition hover:bg-green-100">
                {image ? (
                  <img
                    src={image}
                    alt="Selected crop leaf"
                    className="max-h-64 max-w-full rounded-xl object-contain"
                  />
                ) : (
                  <>
                    <span className="text-5xl">🌿</span>

                    <h4 className="mt-4 font-bold text-slate-800">
                      Drop your crop image into the field
                    </h4>

                    <p className="mt-2 text-sm text-slate-500">
                      Or click to browse your device
                    </p>

                    <span className="mt-4 rounded-full bg-white px-4 py-2 text-xs font-semibold text-green-800">
                      JPG · PNG · WEBP · Maximum 10 MB
                    </span>
                  </>
                )}

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>

              {selectedFile && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      {selectedFile.name}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>

                  <button
                    onClick={handleRemoveImage}
                    className="text-sm font-semibold text-red-600 hover:underline"
                  >
                    Remove Image
                  </button>
                </div>
              )}

              {image && (
                <button
                  onClick={handleAnalyze}
                  disabled={loading}
                  className="mt-5 w-full rounded-xl bg-green-700 px-4 py-4 font-bold text-white transition hover:bg-green-800 disabled:bg-green-400"
                >
                  {loading
                    ? '🌱 AI is examining your crop...'
                    : '🔬 Analyze Crop Health'}
                </button>
              )}

              {error && (
                <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  {error}
                </div>
              )}

              {result && (
                <div className="mt-6 rounded-2xl border border-green-200 bg-green-50 p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-green-700">
                        AI Analysis Complete
                      </p>

                      <h4 className="mt-2 text-xl font-bold text-green-950">
                        {prediction}
                      </h4>
                    </div>

                    <span className="rounded-full bg-white px-4 py-2 text-sm font-bold text-green-800">
                      {result.prediction.confidence}% Confidence
                    </span>
                  </div>

                  <div className="mt-5 h-3 overflow-hidden rounded-full bg-green-200">
                    <div
                      className="h-full rounded-full bg-green-700"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.max(0, Number(result.prediction.confidence) || 0)
                        )}%`,
                      }}
                    />
                  </div>

                  <p className="mt-4 text-sm text-green-900">
                    Prediction status:{' '}
                    <strong>
                      {result.prediction.status.replaceAll('_', ' ')}
                    </strong>
                  </p>

                  <p className="mt-4 text-xs leading-5 text-green-800">
                    This is an AI image-based prediction, not a laboratory
                    diagnosis. For uncertain or severe cases, consult a
                    qualified agricultural expert before applying treatment.
                  </p>
                </div>
              )}

              <p className="mt-5 text-xs text-slate-400">
                Model: EfficientNet-B0 · PlantVillage 38-class classifier
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-bold">
                🌾 What crops can I analyze?
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                The model supports trained crop categories including
                Apple, Strawberry, Corn, Tomato, Potato, Grape, Peach,
                Pepper, Cherry, and more. Predictions are limited to the
                classes included in the trained model.
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {supportedCrops.map((crop) => (
                  <span
                    key={crop}
                    className="rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700"
                  >
                    {crop}
                  </span>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Weather page */}
        {activePage === 'Weather' && (
          <section className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-bold">
                🌦️ Weather Intelligence
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Monitor weather conditions and forecast for your farm location.
              </p>

              <form
                onSubmit={(event) => {
                  event.preventDefault()
                  loadWeather()
                }}
                className="mt-5 flex flex-col gap-3 sm:flex-row"
              >
                <input
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                  placeholder="Enter city name"
                  className="min-w-0 flex-1 rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />

                <button
                  type="submit"
                  disabled={weatherLoading}
                  className="rounded-xl bg-green-700 px-6 py-3 font-semibold text-white hover:bg-green-800 disabled:bg-green-400"
                >
                  {weatherLoading ? 'Loading...' : 'Search Weather'}
                </button>
              </form>

              {weatherError && (
                <div className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                  {weatherError}
                </div>
              )}
            </div>

            {weatherLoading && (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
                🌦️ Fetching weather information...
              </div>
            )}

            {weather && !weatherLoading && (
              <>
                <div className="rounded-3xl bg-gradient-to-br from-blue-800 to-sky-500 p-7 text-white shadow-lg">
                  <p className="text-xs font-bold tracking-widest text-blue-100">
                    CURRENT CONDITIONS
                  </p>

                  <h3 className="mt-3 text-2xl font-bold">
                    {location.name || city}
                    {location.country ? `, ${location.country}` : ''}
                  </h3>

                  <p className="mt-2 text-blue-100">
                    {weatherDescription}
                  </p>

                  <p className="mt-5 text-5xl font-bold">
                    {temperature !== undefined ? `${temperature}°C` : '--'}
                  </p>

                  <p className="mt-3 text-sm text-blue-100">
                    Feels like {feelsLike !== undefined ? `${feelsLike}°C` : '--'}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {[
                    { icon: '💧', label: 'Humidity', value: humidity !== undefined ? `${humidity}%` : '--' },
                    { icon: '🌧️', label: 'Precipitation', value: rainfall !== undefined ? `${rainfall} mm` : '--' },
                    { icon: '💨', label: 'Wind Speed', value: windSpeed !== undefined ? `${windSpeed} km/h` : '--' },
                    { icon: '🌡️', label: 'Temperature', value: temperature !== undefined ? `${temperature}°C` : '--' },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                      <p className="text-sm text-slate-500">
                        {item.icon} {item.label}
                      </p>
                      <p className="mt-4 text-2xl font-bold">
                        {item.value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h3 className="text-lg font-bold">
                    📅 Weather Forecast
                  </h3>

                  <div className="mt-5 space-y-3">
                    {forecastDays.length > 0 ? (
                      forecastDays.map((day, index) => {
                        const high =
                          day.max_temp ??
                          day.temperature_2m_max ??
                          day.temp_max

                        const low =
                          day.min_temp ??
                          day.temperature_2m_min ??
                          day.temp_min

                        const rain =
                          day.precipitation_probability ??
                          day.precipitation_probability_max ??
                          day.rain_probability

                        return (
                          <div
                            key={day.date || day.time || index}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4"
                          >
                            <p className="font-semibold">
                              {formatDay(day.date || day.time)}
                            </p>

                            <p>
                              <strong>{high !== undefined ? `${high}°` : '--'}</strong>
                              <span className="ml-3 text-slate-500">
                                {low !== undefined ? `${low}°` : '--'}
                              </span>
                            </p>

                            <p className="text-sm text-blue-700">
                              🌧️ {rain !== undefined ? `${rain}%` : '--'}
                            </p>

                            <p className="text-sm text-slate-500">
                              {day.precipitation !== undefined
                                ? `${day.precipitation} mm`
                                : day.precipitation_sum !== undefined
                                  ? `${day.precipitation_sum} mm`
                                  : '--'}
                            </p>
                          </div>
                        )
                      })
                    ) : (
                      <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                        Forecast information is not available.
                      </p>
                    )}
                  </div>
                </div>
              </>
            )}

            <p className="text-center text-xs text-slate-400">
              Weather data provided by Open-Meteo
            </p>
          </section>
        )}

        {/* Soil Intelligence page */}
        {activePage === 'Soil Intelligence' && (
          <section className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-bold">
                🌱 Soil Intelligence
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Explore estimated soil properties using your farm coordinates.
              </p>

              <form
                onSubmit={(event) => {
                  event.preventDefault()
                  loadSoil()
                }}
                className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2"
              >
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Latitude
                  </label>
                  <input
                    type="number"
                    step="any"
                    min="-90"
                    max="90"
                    value={latitude}
                    onChange={(event) => setLatitude(event.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-green-600"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Longitude
                  </label>
                  <input
                    type="number"
                    step="any"
                    min="-180"
                    max="180"
                    value={longitude}
                    onChange={(event) => setLongitude(event.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-green-600"
                  />
                </div>

                <button
                  type="submit"
                  disabled={soilLoading}
                  className="rounded-xl bg-green-700 px-6 py-3 font-semibold text-white hover:bg-green-800 disabled:bg-green-400 sm:col-span-2"
                >
                  {soilLoading ? 'Analyzing Soil...' : 'Analyze Soil'}
                </button>
              </form>

              {soilError && (
                <div className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                  {soilError}
                </div>
              )}
            </div>

            {soilLoading && (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
                🧪 Fetching soil information...
              </div>
            )}

            {soil && !soilLoading && (
              <>
                <div className="rounded-3xl bg-gradient-to-br from-green-900 to-emerald-600 p-7 text-white shadow-lg">
                  <p className="text-xs font-bold tracking-widest text-green-100">
                    SOIL ANALYSIS RESULTS
                  </p>

                  <h3 className="mt-3 text-2xl font-bold">
                    Soil Properties
                  </h3>

                  <p className="mt-3 text-sm text-green-100">
                    Location: {soil.location?.latitude}, {soil.location?.longitude}
                  </p>

                  <p className="mt-2 text-sm text-green-100">
                    Soil depth: {soil.depth || '0-5 cm'}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {[
                    {
                      icon: '⚗️',
                      label: 'Soil pH',
                      item: soilPH,
                      description: 'Estimated soil acidity or alkalinity',
                    },
                    {
                      icon: '🌿',
                      label: 'Total Nitrogen',
                      item: soilNitrogen,
                      description: 'Estimated nitrogen content',
                    },
                    {
                      icon: '🌱',
                      label: 'Organic Carbon',
                      item: soilOrganicCarbon,
                      description: 'Estimated organic carbon content',
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                    >
                      <p className="text-sm text-slate-500">
                        {item.icon} {item.label}
                      </p>

                      <p className="mt-5 text-2xl font-bold">
                        {soilValue(item.item)}
                      </p>

                      <p className="mt-2 text-xs text-slate-500">
                        {item.description}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
                  <h4 className="font-semibold text-amber-900">
                    Important Information
                  </h4>

                  <p className="mt-2 text-sm leading-6 text-amber-800">
                    {soil.note ||
                      'These are model-based soil estimates, not laboratory soil-test results. Use a local soil test before making fertilizer decisions.'}
                  </p>

                  <p className="mt-3 text-xs text-amber-700">
                    Data source: {soil.source || 'ISRIC SoilGrids'}
                  </p>
                </div>
              </>
            )}
          </section>
        )}

        {/* AI Chatbot */}
        {activePage === 'AI Farming Chat' && (
          <section className="space-y-6">
            <div className="rounded-3xl bg-gradient-to-br from-green-900 to-emerald-600 p-7 text-white">
              <p className="text-xs font-bold tracking-widest text-green-200">
                AGRIMIND AI
              </p>

              <h3 className="mt-3 text-2xl font-bold md:text-3xl">
                Your intelligent farming companion.
              </h3>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-green-100">
                Ask about crop health, disease prevention, irrigation,
                soil nutrients, and agricultural practices. Your assistant
                uses AI and retrieved agricultural knowledge to help answer
                farming questions.
              </p>
            </div>

            <Chatbot />
          </section>
        )}

        <footer className="mt-10 border-t border-slate-200 pt-5 text-center text-xs text-slate-400">
          AI Smart Farming Assistant · Powered by AI, FastAPI, and React
        </footer>
      </main>
    </div>
  )
}

export default App
