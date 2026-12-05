
import os

from pathlib import Path
from dotenv import load_dotenv
from google import genai
from google.genai import types

from .prompts import SYSTEM_PROMPT
from .rag import retrieve_context


BASE_DIR = Path(__file__).resolve().parent.parent

load_dotenv(BASE_DIR / ".env")

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if not GEMINI_API_KEY:
    raise ValueError(
        "GEMINI_API_KEY not found. Check your backend .env file."
    )

client = genai.Client(
    api_key=GEMINI_API_KEY
)

MODEL_NAME = "gemini-3.5-flash-lite"

MAX_HISTORY_MESSAGES = 12


def normalize_history(history):
    normalized = []

    if not isinstance(history, list):
        return normalized

    for item in history[-MAX_HISTORY_MESSAGES:]:
        if not isinstance(item, dict):
            continue

        role = item.get("role")
        content = item.get("content", item.get("text", ""))

        if not isinstance(content, str) or not content.strip():
            continue

        if role == "assistant":
            role = "model"

        if role not in ("user", "model"):
            continue

        normalized.append({
            "role": role,
            "parts": [{"text": content.strip()}]
        })

    return normalized


def build_rag_context(question):
    documents = retrieve_context(
        question,
        top_k=4
    )

    if not documents:
        return ""

    context_parts = []

    for index, document in enumerate(documents, start=1):
        source = document.get("source", "Agricultural knowledge source")
        source_url = document.get("source_url", "")
        content = document.get("content", "")

        context_parts.append(
            f"""
Reference {index}
Source: {source}
Source URL: {source_url}
Content:
{content}
"""
        )

    return "\n\n".join(context_parts)


def generate_chat_response(message, history=None):
    if not isinstance(message, str) or not message.strip():
        raise ValueError("Message cannot be empty.")

    question = message.strip()

    history = normalize_history(history)

    rag_context = build_rag_context(question)

    if rag_context:
        final_message = f"""
Retrieved agricultural knowledge:

{rag_context}

Farmer's current question:
{question}

Instructions:
Use the retrieved references when relevant.
Do not invent facts or claim that a reference supports something it does not.
If the references do not answer the question adequately, use your agricultural
knowledge carefully and explain uncertainty when necessary.
"""
    else:
        final_message = question

    contents = history + [
        {
            "role": "user",
            "parts": [
                {
                    "text": final_message
                }
            ]
        }
    ]

    response = client.models.generate_content(
        model=MODEL_NAME,
        contents=contents,
        config=types.GenerateContentConfig(
            system_instruction=SYSTEM_PROMPT,
            temperature=0.4,
            max_output_tokens=2048
        )
    )

    answer = response.text

    if not answer or not answer.strip():
        raise RuntimeError(
            "Gemini returned an empty response."
        )

    return {
        "answer": answer.strip(),
        "model": MODEL_NAME,
        "rag_used": bool(rag_context),
        "sources": [
            {
                "name": document.get("source", ""),
                "url": document.get("source_url", "")
            }
            for document in retrieve_context(question, top_k=4)
        ]
    }
