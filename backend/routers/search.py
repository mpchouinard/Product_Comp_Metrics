import asyncio
import datetime

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db, SearchRecord
from models import SearchRequest
from scrapers.ebay import scrape_ebay
from scrapers.google import scrape_google_shopping
from scrapers.facebook import scrape_facebook_ads
from scoring.score_algo import compute_score, strip_filler

router = APIRouter(prefix="/api", tags=["search"])

PRECISION_PAGES = {"quick": 1, "standard": 1, "deep": 2}

_GOOGLE_SKIPPED = {
    "ad_count": 0, "merchant_count": 0, "multi_source_listings": 0,
    "avg_price": 0.0, "price_range": {"min": 0.0, "max": 0.0}, "status": "skipped_quick_mode",
}


async def _skipped_google() -> dict:
    return _GOOGLE_SKIPPED


@router.post("/search")
async def search(request: SearchRequest, db: Session = Depends(get_db)):
    cleaned = strip_filler(request.keyword)
    pages = PRECISION_PAGES.get(request.precision, 1)

    google_coro = _skipped_google() if request.precision == "quick" else scrape_google_shopping(cleaned, pages)

    ebay_data, google_data, facebook_data = await asyncio.gather(
        scrape_ebay(cleaned, pages),
        google_coro,
        scrape_facebook_ads(cleaned),
    )

    scored = compute_score(ebay_data, google_data)

    result = {
        "keyword": request.keyword,
        "cleaned_keyword": cleaned,
        "precision": request.precision,
        "competition_score": scored["competition_score"],
        "competition_label": scored["competition_label"],
        "score_breakdown": scored["score_breakdown"],
        "sources": {
            "ebay": ebay_data,
            "google_shopping": google_data,
            "facebook_ads": facebook_data,
        },
        "metrics": scored["metrics"],
        "timestamp": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    }

    record = SearchRecord(
        keyword=request.keyword,
        cleaned_keyword=cleaned,
        precision=request.precision,
        competition_score=scored["competition_score"],
        competition_label=scored["competition_label"],
        result=result,
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    result["id"] = record.id

    return result
