from typing import Any

COMPETITION_LABELS = [
    (81, "Highly Competitive"),
    (61, "High Competition"),
    (41, "Moderate Competition"),
    (21, "Low Competition"),
    (0,  "No Competition"),
]

FILLER_WORDS = {
    "best", "top", "cheap", "affordable", "buy", "where", "find", "get",
    "shop", "sale", "deals", "online", "store", "for", "the", "a", "an",
    "and", "or", "in", "on", "at", "with", "from", "that", "this", "these",
    "those", "what", "which", "how", "can", "i", "my", "me", "us", "new",
    "good", "great", "popular", "trending",
}


def strip_filler(keyword: str) -> str:
    words = keyword.lower().split()
    cleaned = [w for w in words if w not in FILLER_WORDS]
    return " ".join(cleaned) if cleaned else keyword.strip()


def _score_volume(total: int) -> float:
    if total >= 2000: return 100.0
    if total >= 1000: return 85.0 + (total - 1000) / 66.7
    if total >= 500:  return 65.0 + (total - 500) / 25.0
    if total >= 100:  return 35.0 + (total - 100) * 0.075
    if total >= 20:   return 10.0 + (total - 20) * 0.3125
    return float(total) / 2.0


def _score_sponsored(ratio: float) -> float:
    return min(ratio * 150.0, 100.0)


def _score_diversity(seller_count: int) -> float:
    if seller_count >= 200: return 100.0
    if seller_count >= 50:  return 70.0 + (seller_count - 50) * 0.2
    if seller_count >= 10:  return 30.0 + (seller_count - 10) * 1.0
    return float(seller_count) * 3.0


def _score_price_compression(price_range: dict, avg_price: float) -> float:
    if avg_price == 0:
        return 0.0
    spread = (price_range["max"] - price_range["min"]) / avg_price
    if spread <= 0.25: return 100.0
    if spread <= 0.75: return 80.0
    if spread <= 1.5:  return 60.0
    if spread <= 3.0:  return 35.0
    return 15.0


def _label(score: float) -> str:
    for threshold, label in COMPETITION_LABELS:
        if score >= threshold:
            return label
    return "No Competition"


def compute_score(ebay: dict[str, Any], google: dict[str, Any]) -> dict[str, Any]:
    total_volume = ebay.get("listing_count", 0) + google.get("ad_count", 0)
    sponsored_ratio = ebay.get("sponsored_ratio", 0.0)
    seller_count = ebay.get("seller_count", 0) + google.get("merchant_count", 0)
    avg_price = ebay.get("avg_price", 0.0)
    price_range = ebay.get("price_range", {"min": 0.0, "max": 0.0})

    v_score  = _score_volume(total_volume)
    s_score  = _score_sponsored(sponsored_ratio)
    d_score  = _score_diversity(seller_count)
    p_score  = _score_price_compression(price_range, avg_price)

    final = round(
        v_score * 0.35 + s_score * 0.30 + d_score * 0.20 + p_score * 0.15,
        1,
    )
    final = min(final, 100.0)

    spread = (
        (price_range["max"] - price_range["min"]) / avg_price
        if avg_price > 0 else 0.0
    )

    return {
        "competition_score": final,
        "competition_label": _label(final),
        "score_breakdown": {
            "volume":            round(v_score, 1),
            "sponsored":         round(s_score, 1),
            "diversity":         round(d_score, 1),
            "price_compression": round(p_score, 1),
        },
        "metrics": {
            "total_ad_volume":   total_volume,
            "sponsored_ratio":   round(sponsored_ratio, 3),
            "seller_count":      seller_count,
            "price_range_spread": round(spread, 2),
        },
    }
