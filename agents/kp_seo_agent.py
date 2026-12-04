#!/usr/bin/env python3
"""
VedicWisdom KP SEO Content Agent
--------------------------------
Fetches trending public astrology questions (without login) from Reddit
(r/vedicastrology, r/KPastrology) across Career, Marriage, Wealth, Health,
and Children, applies classical KP Astrology rules from kp_rules.md using
Google Gemini API (gemini-3.5-flash-lite), and saves bilingual (Hindi + English)
SEO articles with Title, Meta Description, and FAQPage JSON-LD Schema into
data/kp_insights.json.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

BASE_DIR = Path(__file__).resolve().parent.parent
KP_RULES_PATH = BASE_DIR / "kp_rules.md"
FALLBACK_KP_RULES_PATH = BASE_DIR / "lib" / "kp_rules.md"
OUTPUT_PATH = BASE_DIR / "data" / "kp_insights.json"

GEMINI_MODEL = "gemini-3.5-flash-lite"
USER_AGENT = "VedicWisdom-KP-SEO-Agent/1.0 (https://www.vedicwisdom.world)"

MANDATORY_HI_CTA = (
    "अपनी कुंडली से सटीक उत्तर जानने के लिए www.vedicwisdom.world पर निःशुल्क रजिस्टर करें।"
)
MANDATORY_HI_DISCLAIMER = (
    "अस्वीकरण: यह लेख केवल शैक्षिक एवं आध्यात्मिक मार्गदर्शन के उद्देश्य से प्रस्तुत किया गया है।"
)
MANDATORY_EN_CTA = (
    "Register for free at www.vedicwisdom.world to get accurate answers from your personal Kundli."
)
MANDATORY_EN_DISCLAIMER = (
    "Disclaimer: For educational and spiritual guidance only."
)

CATEGORIES = [
    ("career", "Career & Job / Business", "करियर, नौकरी और व्यापार"),
    ("marriage", "Marriage & Relationships", "विवाह और दांपत्य जीवन"),
    ("wealth", "Wealth, Finance & Property", "धन, आर्थिक स्थिति और संपत्ति"),
    ("health", "Health & Recovery", "स्वास्थ्य और रोग निवारण"),
    ("children", "Children & Progeny", "संतान सुख और परिवार विस्तार"),
]

REDDIT_FEEDS = [
    "https://www.reddit.com/r/vedicastrology/hot.json?limit=35",
    "https://www.reddit.com/r/vedicastrology/top.json?t=month&limit=35",
    "https://www.reddit.com/r/KPastrology/hot.json?limit=35",
    "https://www.reddit.com/r/KPastrology/top.json?t=month&limit=35",
]

CATEGORY_KEYWORDS = {
    "career": re.compile(
        r"\b(career|job|work|business|promotion|profession|unemployed|interview|company|govt|upsc|10th|6th)\b",
        re.IGNORECASE,
    ),
    "marriage": re.compile(
        r"\b(marriage|married|spouse|wife|husband|partner|divorce|relationship|love|wedding|delay|7th)\b",
        re.IGNORECASE,
    ),
    "wealth": re.compile(
        r"\b(wealth|money|finance|financial|debt|loan|rich|income|salary|property|house|invest|2nd|11th)\b",
        re.IGNORECASE,
    ),
    "health": re.compile(
        r"\b(health|disease|illness|sick|medical|surgery|mental|stress|anxiety|hospital|recovery|6th|8th|12th)\b",
        re.IGNORECASE,
    ),
    "children": re.compile(
        r"\b(child|children|baby|progeny|pregnancy|conceive|son|daughter|fertility|5th|santan)\b",
        re.IGNORECASE,
    ),
}


def load_env_file(env_path: Path) -> None:
    """Load key=value pairs from .env / .env.local into os.environ if unset."""
    if not env_path.exists():
        return
    for raw_line in env_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        if key and key not in os.environ:
            os.environ[key] = value


def get_gemini_api_key() -> str:
    """Resolve Gemini API key from environment or .env.local / .env files."""
    load_env_file(BASE_DIR / ".env.local")
    load_env_file(BASE_DIR / ".env")
    api_key = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY") or ""
    if not api_key:
        raise RuntimeError(
            "GEMINI_API_KEY or GOOGLE_API_KEY is required. Set it in environment or .env.local."
        )
    return api_key


def read_kp_rules() -> str:
    """Read kp_rules.md from the project root (or lib/ fallback)."""
    for candidate in (KP_RULES_PATH, FALLBACK_KP_RULES_PATH):
        if candidate.exists():
            return candidate.read_text(encoding="utf-8")
    raise FileNotFoundError(
        f"kp_rules.md not found at {KP_RULES_PATH} or {FALLBACK_KP_RULES_PATH}"
    )


def load_existing_insights() -> dict[str, Any]:
    """Load existing data/kp_insights.json if present."""
    if not OUTPUT_PATH.exists():
        return {"updated_at": None, "total_articles": 0, "articles": []}
    try:
        data = json.loads(OUTPUT_PATH.read_text(encoding="utf-8"))
        if isinstance(data, dict) and isinstance(data.get("articles"), list):
            return data
    except (json.JSONDecodeError, OSError):
        pass
    return {"updated_at": None, "total_articles": 0, "articles": []}


def fetch_reddit_discussions() -> list[dict[str, Any]]:
    """Fetch public Reddit posts without authentication from r/vedicastrology and r/KPastrology."""
    posts: list[dict[str, Any]] = []
    seen_titles: set[str] = set()

    for url in REDDIT_FEEDS:
        req = urllib.request.Request(
            url,
            headers={
                "User-Agent": USER_AGENT,
                "Accept": "application/json",
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=15) as resp:
                payload = json.loads(resp.read().decode("utf-8"))
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as exc:
            print(f"[WARN] Could not fetch {url}: {exc}", file=sys.stderr)
            continue

        children = payload.get("data", {}).get("children", [])
        for item in children:
            post = item.get("data", {})
            title = (post.get("title") or "").strip()
            if not title or title.lower() in seen_titles:
                continue
            if post.get("stickied") or post.get("over_18"):
                continue

            seen_titles.add(title.lower())
            selftext = (post.get("selftext") or "").strip().replace("\n", " ")
            posts.append(
                {
                    "title": title,
                    "snippet": selftext[:280],
                    "subreddit": post.get("subreddit_name_prefixed", "r/vedicastrology"),
                    "score": int(post.get("score") or 0),
                    "num_comments": int(post.get("num_comments") or 0),
                    "permalink": f"https://www.reddit.com{post.get('permalink', '')}",
                }
            )

    posts.sort(key=lambda p: (p["score"] + p["num_comments"] * 2), reverse=True)
    return posts


def bucket_posts_by_category(
    posts: list[dict[str, Any]], existing_questions: set[str]
) -> dict[str, list[dict[str, Any]]]:
    """Group fetched Reddit discussions into the 5 target life domains."""
    buckets: dict[str, list[dict[str, Any]]] = {cat: [] for cat, _, _ in CATEGORIES}
    for post in posts:
        title_lower = post["title"].lower()
        if title_lower in existing_questions:
            continue
        combined = f"{post['title']} {post['snippet']}"
        for cat, _, _ in CATEGORIES:
            if CATEGORY_KEYWORDS[cat].search(combined):
                buckets[cat].append(post)
    return buckets


def call_gemini_json(api_key: str, system_instruction: str, user_prompt: str) -> Any:
    """Call Gemini 3.5 Flash Lite returning structured JSON (SDK first, REST fallback)."""
    try:
        from google import genai  # type: ignore
        from google.genai import types  # type: ignore

        client = genai.Client(api_key=api_key)
        response = client.models.generate_content(
            model=GEMINI_MODEL,
            contents=user_prompt,
            config=types.GenerateContentConfig(
                system_instruction=system_instruction,
                temperature=0.2,
                response_mime_type="application/json",
            ),
        )
        raw_text = (response.text or "").strip()
        return json.loads(raw_text)
    except ImportError:
        pass

    endpoint = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"{GEMINI_MODEL}:generateContent?key={api_key}"
    )
    body = {
        "systemInstruction": {"parts": [{"text": system_instruction}]},
        "contents": [{"role": "user", "parts": [{"text": user_prompt}]}],
        "generationConfig": {
            "temperature": 0.2,
            "responseMimeType": "application/json",
        },
    }
    req = urllib.request.Request(
        endpoint,
        data=json.dumps(body).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=90) as resp:
        result = json.loads(resp.read().decode("utf-8"))

    candidates = result.get("candidates", [])
    if not candidates:
        raise RuntimeError(f"Empty Gemini response: {result}")
    text = candidates[0]["content"]["parts"][0]["text"]
    return json.loads(text)


def slugify(text: str) -> str:
    """Create a clean URL-friendly slug."""
    cleaned = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return cleaned[:80] or f"kp-insight-{int(datetime.now(timezone.utc).timestamp())}"


def ensure_footer_and_disclaimer(article: dict[str, Any]) -> dict[str, Any]:
    """Guarantee mandatory CTA and educational/spiritual disclaimer on both EN and HI articles."""
    hi = article.setdefault("hi", {})
    hi_md = (hi.get("article_markdown") or "").strip()
    if MANDATORY_HI_CTA not in hi_md or "www.vedicwisdom.world" not in hi_md:
        hi_md = f"{hi_md}\n\n---\n\n**{MANDATORY_HI_CTA}**"
    if "केवल शैक्षिक एवं आध्यात्मिक मार्गदर्शन" not in hi_md:
        hi_md = f"{hi_md}\n\n*{MANDATORY_HI_DISCLAIMER}*"
    hi["article_markdown"] = hi_md

    en = article.setdefault("en", {})
    en_md = (en.get("article_markdown") or "").strip()
    if "www.vedicwisdom.world" not in en_md:
        en_md = f"{en_md}\n\n---\n\n**{MANDATORY_EN_CTA}**"
    if "educational and spiritual guidance" not in en_md.lower():
        en_md = f"{en_md}\n\n*{MANDATORY_EN_DISCLAIMER}*"
    en["article_markdown"] = en_md

    return article


def build_generation_prompt(
    kp_rules: str,
    buckets: dict[str, list[dict[str, Any]]],
    existing_titles: list[str],
) -> tuple[str, str]:
    """Construct system instruction and user prompt for Gemini 3.5 Flash Lite."""
    system_instruction = f"""You are a senior Krishnamurti Paddhati (KP) Astrology Researcher and Bilingual SEO Editor for VedicWisdom (www.vedicwisdom.world).

Strictly ground every astrological explanation in the following KP ruleset (kp_rules.md):
{kp_rules}

MANDATORY OUTPUT RULES:
1. Select or synthesize EXACTLY 5 NEW, high-demand astrological questions — 1 each for:
   - career
   - marriage
   - wealth
   - health
   - children
2. Prioritize the real public Reddit discussions provided below (avoiding any topics already in existing_titles).
3. Every article MUST explain the answer rigorously using:
   - **KP Cuspal Sub-Lord (CSL)** (Promise vs Delay vs Denial)
   - **Cuspal Interlinks** (exact primary, supporting, and obstructing house numbers)
   - **4-Fold Significators (Level 1 to Level 4)** and **Dasha-Bhukti-Antara + Ruling Planets** timing logic.
4. Provide BOTH complete English (`en`) and complete Hindi (`hi` in natural Devanagari) versions for each of the 5 articles, including:
   - `title` (SEO-optimized)
   - `meta_description` (140-160 characters)
   - `keywords` (list of 5-8 SEO keywords)
   - `article_markdown` (detailed, well-structured, 450-650 words per language)
   - `faq_schema` (valid Schema.org `FAQPage` JSON-LD object with 3-4 Q&As)
5. End every Hindi article with:
   "{MANDATORY_HI_CTA}"
   and
   "{MANDATORY_HI_DISCLAIMER}"
6. End every English article with:
   "{MANDATORY_EN_CTA}"
   and
   "{MANDATORY_EN_DISCLAIMER}"
7. Return STRICT JSON matching this top-level schema:
{{
  "articles": [
    {{
      "category": "career|marriage|wealth|health|children",
      "source_subreddit": "r/vedicastrology or r/KPastrology",
      "source_question": "The extracted public question",
      "en": {{
        "title": "...",
        "meta_description": "...",
        "keywords": ["..."],
        "article_markdown": "...",
        "faq_schema": {{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "mainEntity": [
            {{
              "@type": "Question",
              "name": "...",
              "acceptedAnswer": {{ "@type": "Answer", "text": "..." }}
            }}
          ]
        }}
      }},
      "hi": {{
        "title": "...",
        "meta_description": "...",
        "keywords": ["..."],
        "article_markdown": "...",
        "faq_schema": {{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "mainEntity": [
            {{
              "@type": "Question",
              "name": "...",
              "acceptedAnswer": {{ "@type": "Answer", "text": "..." }}
            }}
          ]
        }}
      }}
    }}
  ]
}}"""

    compact_buckets = {
        cat: posts[:8] for cat, posts in buckets.items()
    }
    user_prompt = json.dumps(
        {
            "task": "Extract 5 most-asked new questions (1 per category: career, marriage, wealth, health, children) from these public Reddit discussions and generate bilingual KP SEO articles.",
            "existing_titles_to_avoid": existing_titles[-30:],
            "reddit_discussions_by_category": compact_buckets,
        },
        ensure_ascii=False,
        indent=2,
    )
    return system_instruction, user_prompt


def run_agent(dry_run: bool = False) -> Path:
    """Execute the full Reddit -> Gemini KP SEO -> JSON pipeline."""
    kp_rules = read_kp_rules()
    existing_data = load_existing_insights()
    existing_articles: list[dict[str, Any]] = existing_data.get("articles", [])
    existing_slugs = {a.get("slug") for a in existing_articles if a.get("slug")}
    existing_questions = {
        (a.get("source_question") or "").strip().lower()
        for a in existing_articles
        if a.get("source_question")
    }
    existing_titles = [
        a.get("en", {}).get("title", "") for a in existing_articles if a.get("en", {}).get("title")
    ]

    print("[1/4] Fetching public Reddit discussions (no login required)...")
    posts = fetch_reddit_discussions()
    print(f"      Collected {len(posts)} unique public posts.")

    buckets = bucket_posts_by_category(posts, existing_questions)
    for cat, _, _ in CATEGORIES:
        print(f"      - {cat}: {len(buckets[cat])} candidate discussions")

    if dry_run:
        print("[DRY RUN] Skipping Gemini API call and file write.")
        return OUTPUT_PATH

    api_key = get_gemini_api_key()
    system_instruction, user_prompt = build_generation_prompt(kp_rules, buckets, existing_titles)

    print(f"[2/4] Generating 5 bilingual KP SEO articles via {GEMINI_MODEL}...")
    generated = call_gemini_json(api_key, system_instruction, user_prompt)
    new_articles = generated.get("articles", [])
    if not isinstance(new_articles, list) or not new_articles:
        raise RuntimeError(f"Gemini returned invalid articles payload: {generated}")

    now_iso = datetime.now(timezone.utc).isoformat()
    added_count = 0
    for idx, art in enumerate(new_articles, start=1):
        en_title = art.get("en", {}).get("title") or art.get("source_question") or f"kp-article-{idx}"
        slug = slugify(en_title)
        if slug in existing_slugs:
            slug = f"{slug}-{int(datetime.now(timezone.utc).timestamp())}"

        enriched = ensure_footer_and_disclaimer(
            {
                "id": f"kp-{datetime.now(timezone.utc).strftime('%Y%m%d')}-{idx}-{art.get('category', 'general')}",
                "slug": slug,
                "category": art.get("category", "general"),
                "source_subreddit": art.get("source_subreddit", "r/vedicastrology"),
                "source_question": art.get("source_question", ""),
                "created_at": now_iso,
                "en": art.get("en", {}),
                "hi": art.get("hi", {}),
            }
        )
        existing_articles.insert(0, enriched)
        existing_slugs.add(slug)
        added_count += 1

    print(f"[3/4] Saving {added_count} new articles to {OUTPUT_PATH}...")
    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    output_payload = {
        "updated_at": now_iso,
        "total_articles": len(existing_articles),
        "articles": existing_articles,
    }
    OUTPUT_PATH.write_text(json.dumps(output_payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[4/4] Done! Total articles in {OUTPUT_PATH}: {len(existing_articles)}")
    return OUTPUT_PATH


def main() -> None:
    parser = argparse.ArgumentParser(description="VedicWisdom KP SEO Content Agent")
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Fetch public Reddit discussions without calling Gemini or writing output.",
    )
    args = parser.parse_args()
    run_agent(dry_run=args.dry_run)


if __name__ == "__main__":
    main()
