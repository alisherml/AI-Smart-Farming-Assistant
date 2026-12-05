
from fastapi import APIRouter, HTTPException, Query
import httpx

router = APIRouter(
    prefix="/api/v1/weather",
    tags=["Weather"]
)

GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search"
FORECAST_URL = "https://api.open-meteo.com/v1/forecast"


def get_weather_description(code):
    descriptions = {
        0: "Clear sky",
        1: "Mainly clear",
        2: "Partly cloudy",
        3: "Overcast",
        45: "Fog",
        48: "Depositing rime fog",
        51: "Light drizzle",
        53: "Moderate drizzle",
        55: "Dense drizzle",
        61: "Slight rain",
        63: "Moderate rain",
        65: "Heavy rain",
        71: "Slight snowfall",
        73: "Moderate snowfall",
        75: "Heavy snowfall",
        80: "Slight rain showers",
        81: "Moderate rain showers",
        82: "Violent rain showers",
        95: "Thunderstorm",
        96: "Thunderstorm with hail",
        99: "Thunderstorm with heavy hail"
    }

    return descriptions.get(code, "Unknown weather condition")


@router.get("/")
async def get_weather(city: str = Query(..., min_length=2, max_length=100)):

    try:
        async with httpx.AsyncClient(timeout=20.0) as client:

            # Step 1: Find city coordinates
            geo_response = await client.get(
                GEOCODING_URL,
                params={
                    "name": city,
                    "count": 1,
                    "language": "en"
                }
            )

            geo_response.raise_for_status()
            geo_data = geo_response.json()

            results = geo_data.get("results", [])

            if not results:
                raise HTTPException(
                    status_code=404,
                    detail="City not found."
                )

            location = results[0]

            latitude = location["latitude"]
            longitude = location["longitude"]

            # Step 2: Get current weather and 7-day forecast
            weather_response = await client.get(
                FORECAST_URL,
                params={
                    "latitude": latitude,
                    "longitude": longitude,
                    "current": (
                        "temperature_2m,"
                        "relative_humidity_2m,"
                        "apparent_temperature,"
                        "precipitation,"
                        "weather_code,"
                        "wind_speed_10m"
                    ),
                    "daily": (
                        "weather_code,"
                        "temperature_2m_max,"
                        "temperature_2m_min,"
                        "precipitation_sum,"
                        "precipitation_probability_max,"
                        "sunrise,"
                        "sunset"
                    ),
                    "forecast_days": 7,
                    "timezone": "auto"
                }
            )

            weather_response.raise_for_status()
            weather_data = weather_response.json()

            current = weather_data["current"]
            daily = weather_data["daily"]

            return {
                "success": True,
                "location": {
                    "city": location["name"],
                    "country": location.get("country"),
                    "latitude": latitude,
                    "longitude": longitude,
                    "timezone": weather_data.get("timezone")
                },
                "current": {
                    "time": current["time"],
                    "temperature": current["temperature_2m"],
                    "feels_like": current["apparent_temperature"],
                    "humidity": current["relative_humidity_2m"],
                    "precipitation": current["precipitation"],
                    "wind_speed": current["wind_speed_10m"],
                    "weather_code": current["weather_code"],
                    "description": get_weather_description(
                        current["weather_code"]
                    )
                },
                "forecast": [
                    {
                        "date": daily["time"][i],
                        "weather_code": daily["weather_code"][i],
                        "description": get_weather_description(
                            daily["weather_code"][i]
                        ),
                        "max_temperature": daily["temperature_2m_max"][i],
                        "min_temperature": daily["temperature_2m_min"][i],
                        "precipitation": daily["precipitation_sum"][i],
                        "rain_probability": daily[
                            "precipitation_probability_max"
                        ][i],
                        "sunrise": daily["sunrise"][i],
                        "sunset": daily["sunset"][i]
                    }
                    for i in range(len(daily["time"]))
                ],
                "units": weather_data.get("current_units")
            }

    except HTTPException:
        raise

    except httpx.HTTPError:
        raise HTTPException(
            status_code=502,
            detail="Unable to retrieve weather information."
        )
