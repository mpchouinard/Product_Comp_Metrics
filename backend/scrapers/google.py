import os
import httpx
from typing import Any

SERPAPI_KEY = os.getenv("SERPAPI_KEY", "")
SERPAPI_URL = "https://serpapi.com/search"


async def scrape_google_shopping(keyword: str, pages: int = 1) -> dict[str, Any]:
    if not SERPAPI_KEY:
        return _unavailable("no_api_key")

    all_prices: list[float] = []
    all_sources: set[str] = set()
    total_ad_count = 0
    multi_source_count = 0

    try:
        async with httpx.AsyncClient(timeout=30) as client:
            for page in range(pages):
                params = {
                    "engine": "google_shopping",
                    "q": keyword,
                    "api_key": SERPAPI_KEY,
                    "num": 40,
                    "hl": "en",
                    "gl": "us",
                    "start": page * 40,
                }
                resp = await client.get(SERPAPI_URL, params=params)
                resp.raise_for_status()
                data = resp.json()

                main_results = data.get("shopping_results", [])
                inline_results = data.get("inline_shopping_results", [])
                all_results = main_results + inline_results
                total_ad_count += len(all_results)

                for item in all_results:
                    price = item.get("extracted_price")
                    if isinstance(price, (int, float)) and price > 0:
                        all_prices.append(float(price))

                    source = item.get("source")
                    if source:
                        all_sources.add(source.strip())

                    if item.get("multiple_sources") is True:
                        multi_source_count += 1

        if not total_ad_count:
            return _unavailable("no_results")

        all_prices = all_prices or [0.0]
        return {
            "ad_count": total_ad_count,
            "merchant_count": len(all_sources),
            "multi_source_listings": multi_source_count,
            "avg_price": round(sum(all_prices) / len(all_prices), 2),
            "price_range": {"min": min(all_prices), "max": max(all_prices)},
            "status": "ok",
        }

    except httpx.HTTPStatusError as exc:
        return _unavailable(f"http_{exc.response.status_code}")
    except Exception as exc:
        return _unavailable(f"error: {exc}")


def _unavailable(reason: str) -> dict[str, Any]:
    return {
        "ad_count": 0,
        "merchant_count": 0,
        "multi_source_listings": 0,
        "avg_price": 0.0,
        "price_range": {"min": 0.0, "max": 0.0},
        "status": reason,
    }
