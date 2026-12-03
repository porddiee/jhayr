import logging
from typing import Optional, Any
from backend.app.core.config import settings

logger = logging.getLogger("trendpredict.db")

class SupabaseManager:
    """
    Manages connections to Supabase PostgreSQL.
    If Supabase credentials are not provided (e.g., local initial testing),
    it provides safe fallback responses to ensure continuous operations.
    """
    def __init__(self):
        self._client: Optional[Any] = None
        self._initialized = False

    def get_client(self) -> Optional[Any]:
        if not self._initialized:
            if settings.SUPABASE_URL and (settings.SUPABASE_SERVICE_ROLE_KEY or settings.SUPABASE_ANON_KEY):
                try:
                    from supabase import create_client, Client
                    key = settings.SUPABASE_SERVICE_ROLE_KEY or settings.SUPABASE_ANON_KEY
                    self._client = create_client(settings.SUPABASE_URL, key)
                    logger.info("Connected to Supabase PostgreSQL successfully.")
                except Exception as e:
                    logger.warning(f"Could not initialize Supabase client: {e}. Running in local mock mode.")
            else:
                logger.info("Supabase credentials not configured in .env. Running in local mock fallback mode.")
            self._initialized = True
        return self._client

    @property
    def is_connected(self) -> bool:
        return self.get_client() is not None

supabase_manager = SupabaseManager()
