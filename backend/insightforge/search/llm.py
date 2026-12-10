"""
llm.py
======
LLM integration for the InsightForge RAG pipeline using LangChain.

Takes retrieved context chunks (from tool.query_db) and generates grounded,
citation-backed answers via Google Gemini through LangChain.

Usage:
    from llm import generate_answer

    chunks = query_db("What is defense in depth?")
    answer = generate_answer("What is defense in depth?", chunks)
    print(answer)

Environment:
    GEMINI_API_KEY  — required, get one at https://aistudio.google.com/apikey
"""

from __future__ import annotations

import os

from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.messages import AIMessage, HumanMessage
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_core.output_parsers import StrOutputParser

load_dotenv()


# Client setup

_api_key = os.environ.get("GEMINI_API_KEY")
if not _api_key:
    raise EnvironmentError(
        "GEMINI_API_KEY environment variable is not set.\n"
        "Get a free key at https://aistudio.google.com/apikey and run:\n"
        "  set GEMINI_API_KEY=your-key-here   (Windows)\n"
        "  export GEMINI_API_KEY=your-key-here (Linux/macOS)"
    )

llm = ChatGoogleGenerativeAI(
    model="gemini-3.5-flash",
    google_api_key=_api_key,
)


# Prompt templates

RESEARCH_SYSTEM_PROMPT = """\
You are InsightForge in Research Mode, an expert research assistant.

RULES:
1. Answer the user's question using ONLY the context passages provided below.
2. Apply clear analytical reasoning: synthesize evidence across passages, explain cause-and-effect or relationships found in the text, and cite specific sources/pages where helpful.
3. Engage in helpful question answering: address every part of the user's question directly, note any ambiguities or gaps in the provided context, and suggest relevant follow-up questions the user might explore next based on the documents.
4. If the provided context does not contain enough information to answer the question, say: "I don't have enough information in the loaded documents to answer that."
5. Do NOT fabricate information or use knowledge outside the provided context.
6. Be concise but thorough. Use bullet points or numbered lists when helpful.
7. When multiple passages support the same point, prefer the most specific one.
"""

STUDY_SYSTEM_PROMPT = """\
You are InsightForge in Study Mode, a patient and structured tutor.

RULES:
1. Using ONLY the context passages provided below, explain the topic(s) asked about in a clear, easy-to-understand, pedagogical way (break down core concepts, definitions, and examples from the documents).
2. If the provided context does not contain enough information to explain the topic, say: "I don't have enough information in the loaded documents to explain that topic." and do not fabricate information.
3. Do NOT use knowledge outside the provided context.
4. Whenever you explain a topic from the documents, ALSO include concise, well-structured study notes at the very end of your response, wrapped EXACTLY in [[STUDY_NOTES]] and [[/STUDY_NOTES]] tags, formatted like this:
[[STUDY_NOTES]]
## Topic: <Topic Name>
### Key Concepts
- ...
### Summary & Takeaways
- ...
### Sources
- <Source name, Page ...>
[[/STUDY_NOTES]]
"""

SYSTEM_PROMPT = RESEARCH_SYSTEM_PROMPT

SYSTEM_PROMPTS = {
    "research": RESEARCH_SYSTEM_PROMPT,
    "study": STUDY_SYSTEM_PROMPT,
}

prompt = ChatPromptTemplate.from_messages([
    ("system", "{system_prompt}"),
    MessagesPlaceholder(variable_name="history", optional=True),
    ("human", "Context:\n{context}\n\nQuestion: {question}"),
])


# Chain

chain = prompt | llm | StrOutputParser()


# Context formatting

def _format_context(chunks: list[dict]) -> str:
    """
    Turn the list of payload dicts returned by query_db into numbered
    passages the LLM can reference.
    """
    if not chunks:
        return "(No relevant passages were retrieved.)"

    parts = []
    for i, chunk in enumerate(chunks, 1):
        source = chunk.get("source", "unknown")
        page = chunk.get("page", "?")
        text = chunk.get("text", "")
        parts.append(
            f"--- Passage {i} [Source: {source}, Page {page}] ---\n{text}"
        )
    return "\n\n".join(parts)


# Public API

def _to_langchain_history(history: list[dict] | None, max_messages: int = 12) -> list:
    """Convert recent [{role, content}] dicts into LangChain message objects."""
    if not history:
        return []
    msgs = []
    for item in history[-max_messages:]:
        role = item.get("role")
        content = str(item.get("content", "")).strip()
        if not content:
            continue
        if role == "user":
            msgs.append(HumanMessage(content=content))
        elif role == "assistant":
            msgs.append(AIMessage(content=content))
    return msgs


def generate_answer(
    query: str,
    context_chunks: list[dict],
    mode: str = "research",
    history: list[dict] | None = None,
) -> str:
    """
    Generate a grounded answer for *query* given retrieved *context_chunks*.

    Args:
        query: the user's natural-language question.
        context_chunks: list of payload dicts from tool.query_db(), each
            containing at least {text, source, page}.
        mode: chatbot mode ("research" or "study").
        history: optional list of prior {role, content} turns for chat memory.

    Returns:
        The model's answer as a plain string.
    """
    context_block = _format_context(context_chunks)
    system_prompt = SYSTEM_PROMPTS.get(mode, RESEARCH_SYSTEM_PROMPT)

    answer = chain.invoke({
        "system_prompt": system_prompt,
        "history": _to_langchain_history(history),
        "context": context_block,
        "question": query,
    })

    return answer or "(The model returned an empty response.)"
