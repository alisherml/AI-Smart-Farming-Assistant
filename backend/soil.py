
import requests
import rasterio
from rasterio.io import MemoryFile
from pyproj import Transformer
from fastapi import APIRouter, HTTPException, Query

router = APIRouter(prefix="/api/v1/soil", tags=["Soil Intelligence"])

SOIL_PROPERTIES = {
    "ph": {
        "map": "phh2o",
        "coverage": "phh2o_0-5cm_Q0.5",
        "factor": 10,
        "unit": "pH"
    },
    "nitrogen": {
        "map": "nitrogen",
        "coverage": "nitrogen_0-5cm_Q0.5",
        "factor": 100,
        "unit": "g/kg"
    },
    "organic_carbon": {
        "map": "soc",
        "coverage": "soc_0-5cm_Q0.5",
        "factor": 10,
        "unit": "g/kg"
    }
}

transformer = Transformer.from_crs(
    "EPSG:4326",
    "ESRI:54042",
    always_xy=True
)


def get_soil_value(property_name, x, y):
    config = SOIL_PROPERTIES[property_name]

    url = (
        f"https://maps.isric.org/mapserv"
        f"?map=/map/{config['map']}.map"
    )

    params = [
        ("SERVICE", "WCS"),
        ("VERSION", "2.0.1"),
        ("REQUEST", "GetCoverage"),
        ("COVERAGEID", config["coverage"]),
        ("FORMAT", "GEOTIFF_INT16"),
        ("SUBSET", f"X({x - 125},{x + 125})"),
        ("SUBSET", f"Y({y - 125},{y + 125})"),
        (
            "SUBSETTINGCRS",
            "http://www.opengis.net/def/crs/EPSG/0/152160"
        ),
        (
            "OUTPUTCRS",
            "http://www.opengis.net/def/crs/EPSG/0/152160"
        )
    ]

    response = requests.get(url, params=params, timeout=40)
    response.raise_for_status()

    with MemoryFile(response.content) as memory_file:
        with memory_file.open() as dataset:
            values = list(dataset.sample([(x, y)], masked=True))
            raw_value = values[0][0]

            if raw_value is None or raw_value is not None and (
                getattr(raw_value, "mask", False)
            ):
                return None

            value = float(raw_value)

            if dataset.nodata is not None and value == dataset.nodata:
                return None

    return round(value / config["factor"], 2)


@router.get("/")
def analyze_soil(
    latitude: float = Query(..., ge=-90, le=90),
    longitude: float = Query(..., ge=-180, le=180)
):
    try:
        x, y = transformer.transform(longitude, latitude)

        soil_data = {}

        for property_name, config in SOIL_PROPERTIES.items():
            value = get_soil_value(property_name, x, y)

            soil_data[property_name] = {
                "value": value,
                "unit": config["unit"]
            }

        return {
            "success": True,
            "location": {
                "latitude": latitude,
                "longitude": longitude
            },
            "soil_data": soil_data,
            "depth": "0-5 cm",
            "source": "ISRIC SoilGrids",
            "note": "These are model-based estimates, not laboratory soil-test results."
        }

    except requests.RequestException as error:
        raise HTTPException(
            status_code=502,
            detail=f"SoilGrids service error: {str(error)}"
        )

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Unable to analyze soil: {str(error)}"
        )

