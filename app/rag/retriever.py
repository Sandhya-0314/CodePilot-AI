import logging
from urllib.parse import urlparse
from app.rag.web_search import search_technical_sources
from app.rag.vector_store import (
    add_search_results,
    get_vector_store
)
TRUSTED_DOMAINS = {
    "docs.python.org",
    "numpy.org",
    "pandas.pydata.org",
    "docs.djangoproject.com",
    "fastapi.tiangolo.com",
    "docs.scipy.org",
    "pytorch.org",
    "scikit-learn.org"
}


def is_trusted_source(url):
    if not url:
        return False

    hostname = urlparse(url).hostname

    if not hostname:
        return False

    return any(
        hostname == domain or hostname.endswith("." + domain)
        for domain in TRUSTED_DOMAINS
    )
logger = logging.getLogger(__name__)


def retrieve_technical_knowledge(
    query: str,
    max_results: int = 5,
    top_k: int = 5
):
    evidence = []
    seen_urls = set()

    # 1. Search fresh technical websites.
    try:
        search_results = search_technical_sources(
            query,
            max_results=max_results
        )

        # Include fresh results directly.
        for result in search_results:
            source_url = result.get("url", "")

            if source_url and source_url in seen_urls:
                continue

            if source_url:
                seen_urls.add(source_url)

            content = result.get("content", "")

            if content:
                evidence.append({
                    "title": result.get("title") or "Untitled",
                    "source_url": source_url,
                    "content": content,
                    "source": "Tavily"
                })

        # 2. Store fresh results in ChromaDB.
        if search_results:
            add_search_results(search_results, query)

    except Exception as error:
        logger.warning(
            "External search unavailable: %s",
            error
        )

    # 3. Retrieve relevant stored documentation.
    try:
        vector_store = get_vector_store()

        documents = vector_store.similarity_search(
            query,
            k=top_k
        )

        for document in documents:
            source_url = document.metadata.get("source_url", "")
            
            if not is_trusted_source(
                document.metadata.get("source_url", "")
            ):
                continue

            if source_url and source_url in seen_urls:
                continue

            if source_url:
                seen_urls.add(source_url)

            evidence.append({
                "title": document.metadata.get("title", "Untitled"),
                "source_url": source_url,
                "content": document.page_content,
                "source": document.metadata.get("source", "ChromaDB")
            })

    except Exception as error:
        logger.warning(
            "ChromaDB retrieval unavailable: %s",
            error
        )

    return evidence
