
from pathlib import Path
import chromadb

from sentence_transformers import SentenceTransformer


BASE_DIR = Path(__file__).resolve().parent
CHROMA_DIR = BASE_DIR / "chroma_db"

MODEL_NAME = "all-MiniLM-L6-v2"

embedding_model = SentenceTransformer(MODEL_NAME)

chroma_client = chromadb.PersistentClient(
    path=str(CHROMA_DIR)
)

collection = chroma_client.get_or_create_collection(
    name="agriculture_knowledge",
    metadata={"hnsw:space": "cosine"}
)


def retrieve_context(question, top_k=4):
    if not question or not question.strip():
        return []

    total_documents = collection.count()

    if total_documents == 0:
        return []

    question_embedding = embedding_model.encode(
        [question.strip()],
        normalize_embeddings=True
    ).tolist()

    results = collection.query(
        query_embeddings=question_embedding,
        n_results=min(top_k, total_documents),
        include=[
            "documents",
            "metadatas",
            "distances"
        ]
    )

    retrieved_documents = []

    for index, document in enumerate(results["documents"][0]):
        metadata = results["metadatas"][0][index]

        retrieved_documents.append({
            "content": document,
            "source": metadata.get("source", "Unknown source"),
            "source_url": metadata.get("source_url", ""),
            "title": metadata.get("title", ""),
            "category": metadata.get("category", "general"),
            "distance": results["distances"][0][index]
        })

    return retrieved_documents
