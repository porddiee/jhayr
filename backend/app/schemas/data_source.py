from typing import List, Optional
from pydantic import BaseModel

class DataSourceItem(BaseModel):
    id: str
    name: str
    type: str
    status: str
    total_records: int
    last_sync: str
    rate_limit_info: str
    description: str

class ImportHistoryItem(BaseModel):
    id: str
    filename: str
    imported_at: str
    total_rows: int
    valid_rows: int
    duplicates_detected: int
    missing_values_handled: int
    status: str

class UploadResponse(BaseModel):
    filename: str
    total_rows: int
    valid_rows: int
    duplicates_cleaned: int
    missing_values_handled: int
    status: str
    preview: List[dict]
