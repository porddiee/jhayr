from fastapi import APIRouter, HTTPException, Depends
from backend.app.schemas.user import LoginRequest, RegisterRequest, TokenResponse, UserProfileResponse

router = APIRouter()

@router.post("/login", response_model=TokenResponse)
async def login(credentials: LoginRequest):
    # In Phase 2: Authenticatable with Supabase or demo credentials
    return TokenResponse(
        access_token="ph_token_demo_eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9",
        user_id="usr_ph_001",
        email=credentials.email,
        full_name="Juan Dela Cruz",
        role="Lead Machine Learning Researcher"
    )

@router.post("/register", response_model=TokenResponse)
async def register(req: RegisterRequest):
    return TokenResponse(
        access_token="ph_token_registered_demo",
        user_id="usr_ph_new",
        email=req.email,
        full_name=req.full_name,
        role="Researcher"
    )

@router.get("/me", response_model=UserProfileResponse)
async def get_me():
    return UserProfileResponse(
        id="usr_ph_001",
        email="admin@trendpredict.ph",
        full_name="Juan Dela Cruz",
        institution="Department of Computer Engineering",
        role="Lead Machine Learning Researcher"
    )
