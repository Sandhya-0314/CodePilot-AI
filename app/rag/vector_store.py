from pathlib import Path
from functools import lru_cache

import torch
from transformers import AutoTokenizer, AutoModel
from langchain_chroma import Chroma
from langchain_core.embeddings import Embeddings
from langchain_core.documents import Document


PROJECT_ROOT = Path(__file__).resolve().parents[2]

CHROMA_DIR = PROJECT_ROOT / "data" / "chroma"

COLLECTION_NAME = "technical_knowledge"

MODEL_NAME = "sentence-transformers/all-MiniLM-L6-v2"


class HuggingFaceEmbeddingModel(Embeddings):

    def __init__(self):

        self.tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)

        self.model = AutoModel.from_pretrained(MODEL_NAME)

        self.model.eval()

    def _generate_embeddings(self, texts):

        inputs = self.tokenizer(
            texts,
            padding=True,
            truncation=True,
            max_length=256,
            return_tensors="pt"
        )

        with torch.no_grad():

            outputs = self.model(**inputs)

        attention_mask = inputs["attention_mask"]

        token_embeddings = outputs.last_hidden_state

        mask = attention_mask.unsqueeze(-1).expand(
            token_embeddings.size()
        ).float()

        summed = torch.sum(token_embeddings * mask, dim=1)

        counts = torch.clamp(mask.sum(dim=1), min=1e-9)

        embeddings = summed / counts

        embeddings = torch.nn.functional.normalize(
            embeddings,
            p=2,
            dim=1
        )

        return embeddings.cpu().tolist()

    def embed_documents(self, texts):

        return self._generate_embeddings(texts)

    def embed_query(self, text):

        return self._generate_embeddings([text])[0]


@lru_cache(maxsize=1)
def get_embedding_model():

    print("Loading Hugging Face embedding model...")

    return HuggingFaceEmbeddingModel()


@lru_cache(maxsize=1)
def get_vector_store():

    print("Initializing ChromaDB connection...")

    embedding_model = get_embedding_model()

    return Chroma(
        collection_name=COLLECTION_NAME,
        embedding_function=embedding_model,
        persist_directory=str(CHROMA_DIR)
    )



def add_search_results(results, query):

    documents = []
    document_ids = []

    for result in results:

        content = result.get("content")

        if not content:
            continue

        source_url = result.get("url") or ""

        document_id = (
            source_url
            if source_url
            else f"{query}:{result.get('title', '')}:{content[:100]}"
        )

        document = Document(
            page_content=content,
            metadata={
                "title": result.get("title") or "Untitled",
                "source_url": source_url,
                "search_query": query,
                "source": "Tavily"
            }
        )

        documents.append(document)
        document_ids.append(document_id)

    if not documents:
        return 0

    vector_store = get_vector_store()

    vector_store.add_documents(
        documents=documents,
        ids=document_ids
    )

    return len(documents)
