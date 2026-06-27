from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    gemini_api_key: str = ""
    openai_api_key: str = ""
    ai_provider: str = "gemini"  # "gemini" or "openai"
    gemini_model: str = "gemini-2.0-flash"
    embedding_model: str = "all-MiniLM-L6-v2"
    faiss_index_dir: str = "./faiss_indexes"
    max_file_size: int = 20 * 1024 * 1024  # 20MB
    chunk_size: int = 1000
    chunk_overlap: int = 200

    class Config:
        env_file = "../.env"
        extra = "ignore"


settings = Settings()
