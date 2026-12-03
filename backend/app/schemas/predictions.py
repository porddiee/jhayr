from typing import List, Optional
from pydantic import BaseModel

class ConfidenceInterval(BaseModel):
    lower_pct: float
    upper_pct: float

class ModelEvaluation(BaseModel):
    model_name: str
    mae: float
    rmse: float
    mape: float
    baseline_mae: float
    training_sample_size: int
    evaluation_split: str

class TimeSeriesPoint(BaseModel):
    date: str
    actual: Optional[float] = None
    forecast: Optional[float] = None
    confidence_lower: Optional[float] = None
    confidence_upper: Optional[float] = None

class PredictionItem(BaseModel):
    topic_id: str
    topic_name: str
    horizon_7d_score: float
    horizon_30d_score: float
    expected_growth_pct: float
    predicted_engagement: int
    trend_classification: str
    confidence_interval: ConfidenceInterval
    model_evaluation: ModelEvaluation
    time_series: List[TimeSeriesPoint]

class TrainModelRequest(BaseModel):
    model_type: str = "RandomForest"
    horizon_days: int = 30
    n_estimators: int = 150
