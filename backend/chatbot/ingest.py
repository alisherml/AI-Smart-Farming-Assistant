
import json
import hashlib
import requests
import chromadb

from pathlib import Path
from bs4 import BeautifulSoup
from sentence_transformers import SentenceTransformer


BASE_DIR = Path(__file__).resolve().parent
SOURCES_FILE = BASE_DIR / "sources.json"
CHROMA_DIR = BASE_DIR / "chroma_db"

MODEL_NAME = "all-MiniLM-L6-v2"
CHUNK_SIZE = 180
CHUNK_OVERLAP = 40

embedding_model = SentenceTransformer(MODEL_NAME)

client = chromadb.PersistentClient(
    path=str(CHROMA_DIR)
)

collection = client.get_or_create_collection(
    name="agriculture_knowledge",
    metadata={"hnsw:space": "cosine"}
)


def extract_webpage(url):
    response = requests.get(
        url,
        timeout=30,
        headers={
            "User-Agent": "AI-Smart-Farming-Assistant/1.0"
        }
    )
    response.raise_for_status()

    soup = BeautifulSoup(response.text, "html.parser")

    for element in soup([
        "script", "style", "nav", "footer",
        "header", "noscript"
    ]):
        element.decompose()

    title = soup.title.get_text(strip=True) if soup.title else url

    text = soup.get_text(separator=" ", strip=True)

    return title, text


def split_text(text):
    words = text.split()
    chunks = []

    step = CHUNK_SIZE - CHUNK_OVERLAP

    for start in range(0, len(words), step):
        chunk = " ".join(words[start:start + CHUNK_SIZE])

        if chunk.strip():
            chunks.append(chunk)

    return chunks


def index_source(source):
    name = source["name"]
    url = source["url"]
    category = source.get("category", "general")

    print(f"\nProcessing: {name}")

    title, text = extract_webpage(url)

    if len(text.split()) < 30:
        raise ValueError("Insufficient readable content on webpage.")

    chunks = split_text(text)

    embeddings = embedding_model.encode(
        chunks,
        normalize_embeddings=True
    ).tolist()

    ids = []
    metadatas = []

    for index, chunk in enumerate(chunks):
        unique_text = f"{url}_{index}_{chunk}"
        chunk_id = hashlib.sha256(
            unique_text.encode("utf-8")
        ).hexdigest()

        ids.append(chunk_id)

        metadatas.append({
            "source": name,
            "source_url": url,
            "title": title,
            "category": category,
            "chunk": index
        })

    collection.upsert(
        ids=ids,
        documents=chunks,
        embeddings=embeddings,
        metadatas=metadatas
    )

    return {
        "source": name,
        "chunks_indexed": len(chunks),
        "success": True
    }


def main():
    with open(SOURCES_FILE, "r", encoding="utf-8") as file:
        config = json.load(file)

    results = []

    for source in config["sources"]:
        try:
            result = index_source(source)
            results.append(result)

            print(f"Successfully indexed: {result['chunks_indexed']} chunks")

        except Exception as error:
            results.append({
                "source": source.get("name", "Unknown"),
                "success": False,
                "error": str(error)
            })

            print(f"Failed: {error}")

    print("\n========== INGESTION SUMMARY ==========")

    for result in results:
        print(result)

    print("\nTotal chunks in knowledge base:", collection.count())


if __name__ == "__main__":
    main()
