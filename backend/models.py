from pydantic import BaseModel
from typing import Optional


class SearchRequest(BaseModel):
    keyword: str
    precision: str = "standard"  # quick, standard, deep


class PriceRange(BaseModel):
    min: float
    max: float


class EbayData(BaseModel):
    listing_count: int
    avg_price: float
    price_range: PriceRange
    sponsored_count: int
    sponsored_ratio: float
    seller_count: int
    total_units_sold: int = 0
    status: str = "ok"


class GoogleData(BaseModel):
    ad_count: int
    merchant_count: int
    multi_source_listings: int = 0
    avg_price: float
    price_range: PriceRange
    status: str


class FacebookData(BaseModel):
    ad_count: int
    status: str


class Sources(BaseModel):
    ebay: EbayData
    google_shopping: GoogleData
    facebook_ads: FacebookData


class ScoreBreakdown(BaseModel):
    volume: float
    sponsored: float
    diversity: float
    price_compression: float


class Metrics(BaseModel):
    total_ad_volume: int
    sponsored_ratio: float
    seller_count: int
    price_range_spread: float


class SearchResult(BaseModel):
    id: Optional[int] = None
    keyword: str
    cleaned_keyword: str
    precision: str
    competition_score: float
    competition_label: str
    score_breakdown: ScoreBreakdown
    sources: Sources
    metrics: Metrics
    timestamp: str


class HistoryItem(BaseModel):
    id: int
    keyword: str
    cleaned_keyword: str
    precision: str
    competition_score: float
    competition_label: str
    created_at: str
