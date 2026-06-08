import os
import httpx
from typing import Any

SERPAPI_KEY = os.getenv("SERPAPI_KEY", "")
SERPAPI_URL = "https://serpapi.com/search"


async def scrape_ebay(keyword: str, pages: int = 1) -> dict[str, Any]:
    if not SERPAPI_KEY:
        return _unavailable("no_api_key")

    all_prices: list[float] = []
    all_sellers: set[str] = set()
    sponsored_count = 0
    listing_count = 0
    total_units_sold = 0

    try:
        async with httpx.AsyncClient(timeout=30) as client:
            for page in range(pages):
                params = {
                    "engine": "ebay",
                    "_nkw": keyword,
                    "api_key": SERPAPI_KEY,
                    "LH_BIN": "1",
                    "_sacat": "0",
                    "_pgn": str(page + 1),
                }
                resp = await client.get(SERPAPI_URL, params=params)
                resp.raise_for_status()
                data = resp.json()

                if page == 0:
                    try:
                        raw = data.get("search_information", {}).get("total_results", 0)
                        listing_count = int(str(raw).replace(",", ""))
                    except (ValueError, TypeError):
                        listing_count = 0

                for item in data.get("organic_results", []):
                    price = item.get("price", {})
                    extracted = price.get("extracted") if isinstance(price, dict) else None
                    if isinstance(extracted, (int, float)) and extracted > 0:
                        all_prices.append(float(extracted))

                    username = (item.get("seller") or {}).get("username")
                    if username:
                        all_sellers.add(username)

                    sold = item.get("extracted_quantity_sold")
                    if isinstance(sold, (int, float)):
                        total_units_sold += int(sold)

                # U+2066 is injected mid-word in "Sponsored" — strip non-ASCII before matching
                for group in data.get("inline_results", []):
                    raw_title = str(group.get("title", "") or group.get("subtitle", ""))
                    ascii_title = raw_title.encode("ascii", "ignore").decode("ascii").lower()
                    if "sponsor" in ascii_title:
                        sponsored_count += len(group.get("items", []))

        if not all_prices:
            all_prices = [0.0]

        total_items = len(all_prices) + sponsored_count
        return {
            "listing_count": listing_count or total_items,
            "avg_price": round(sum(all_prices) / len(all_prices), 2),
            "price_range": {"min": min(all_prices), "max": max(all_prices)},
            "sponsored_count": sponsored_count,
            "sponsored_ratio": round(sponsored_count / max(total_items, 1), 3),
            "seller_count": len(all_sellers),
            "total_units_sold": total_units_sold,
            "status": "ok",
        }

    except httpx.HTTPStatusError as exc:
        return _unavailable(f"http_{exc.response.status_code}")
    except Exception as exc:
        return _unavailable(f"error: {exc}")


def _unavailable(reason: str) -> dict[str, Any]:
    return {
        "listing_count": 0,
        "avg_price": 0.0,
        "price_range": {"min": 0.0, "max": 0.0},
        "sponsored_count": 0,
        "sponsored_ratio": 0.0,
        "seller_count": 0,
        "total_units_sold": 0,
        "status": reason,
    }
