import asyncio
import httpx
from bs4 import BeautifulSoup

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
    "Accept-Encoding": "gzip, deflate, br",
    "Sec-Fetch-Dest": "document",
    "Sec-Fetch-Mode": "navigate",
    "Sec-Fetch-Site": "none",
    "Sec-Fetch-User": "?1",
    "sec-ch-ua": '"Not_A Brand";v="8", "Chromium";v="120", "Google Chrome";v="120"',
    "sec-ch-ua-mobile": "?0",
    "sec-ch-ua-platform": '"Windows"',
    "Upgrade-Insecure-Requests": "1",
    "Cache-Control": "max-age=0",
}


async def test():
    url = "https://www.ebay.com/sch/i.html?_nkw=wireless+earbuds&_sacat=0&LH_BIN=1"
    async with httpx.AsyncClient(headers=HEADERS, follow_redirects=True, timeout=30) as c:
        r = await c.get(url)
    print("Status:", r.status_code)
    print("Final URL:", str(r.url)[:100])
    soup = BeautifulSoup(r.text, "lxml")
    items = soup.select("li.s-item")
    print("Items found:", len(items))
    count_el = soup.select_one(".srp-controls__count-heading")
    print("Count element:", count_el.text.strip() if count_el else "NOT FOUND")
    # Show first 500 chars of body to see what page we're getting
    body_text = soup.get_text()[:300].replace("\n", " ").strip()
    print("Body preview:", body_text)


asyncio.run(test())
