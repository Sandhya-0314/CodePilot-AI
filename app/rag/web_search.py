from tavily import TavilyClient

TRUSTED_DOMAINS = [
    "docs.python.org",
    "numpy.org",
    "pandas.pydata.org",
    "docs.djangoproject.com",
    "fastapi.tiangolo.com",
    "docs.scipy.org",
    "pytorch.org",
    "scikit-learn.org",
]


def search_technical_sources(query: str, max_results: int = 5):

    if not query or not query.strip():
        raise ValueError("Search query cannot be empty.")

    client = TavilyClient()

    response = client.search(
        query=query,
        search_depth="advanced",
        max_results=3,
        include_answer=False,
        include_raw_content="markdown",
        include_domains=TRUSTED_DOMAINS
    )

    results = []

    for item in response.get("results", []):

        content = (
            item.get("raw_content")
            or item.get("content")
            or ""
        )

        if not content:
            continue

        results.append({
            "title": item.get("title") or "Untitled",
            "url": item.get("url") or "",
            "content": content[:3000],
            "score": item.get("score", 0)
        })

    return results
