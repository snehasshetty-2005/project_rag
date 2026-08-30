from datetime import datetime
from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, status
from app.database.mongodb import db
from app.models.user import UserCreate, UserLogin, UserResponse, UserRole
from app.utils.security import get_password_hash, verify_password, create_access_token, get_current_user

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post("/register")
async def register(user_data: UserCreate):
    users_col = db.users_col()
    if users_col is None:
        raise HTTPException(status_code=500, detail="Database not available")

    # Check if email exists
    existing = await users_col.find_one({"email": user_data.email.lower()})
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A user with this email already exists."
        )

    # Hash password & create user
    hashed_pwd = get_password_hash(user_data.password)
    user_doc = {
        "name": user_data.name.strip(),
        "email": user_data.email.lower().strip(),
        "password_hash": hashed_pwd,
        "role": user_data.role if user_data.role in [UserRole.STUDENT, UserRole.ADMIN] else UserRole.STUDENT,
        "created_at": datetime.utcnow(),
        "last_login": datetime.utcnow()
    }

    result = await users_col.insert_one(user_doc)
    user_id = str(result.inserted_id)

    access_token = create_access_token(data={"sub": user_id, "role": user_doc["role"]})

    user_resp = UserResponse(
        id=user_id,
        name=user_doc["name"],
        email=user_doc["email"],
        role=user_doc["role"],
        created_at=user_doc["created_at"],
        last_login=user_doc["last_login"]
    )

    return {
        "success": True,
        "message": "User registered successfully",
        "data": {
            "access_token": access_token,
            "token_type": "bearer",
            "user": user_resp.model_dump(mode="json")
        }
    }


@router.post("/login")
async def login(login_data: UserLogin):
    users_col = db.users_col()
    if users_col is None:
        raise HTTPException(status_code=500, detail="Database not available")

    user_doc = await users_col.find_one({"email": login_data.email.lower().strip()})
    if not user_doc or not verify_password(login_data.password, user_doc["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    # Update last login
    await users_col.update_one(
        {"_id": user_doc["_id"]},
        {"$set": {"last_login": datetime.utcnow()}}
    )

    user_id = str(user_doc["_id"])
    access_token = create_access_token(data={"sub": user_id, "role": user_doc.get("role", UserRole.STUDENT)})

    user_resp = UserResponse(
        id=user_id,
        name=user_doc["name"],
        email=user_doc["email"],
        role=user_doc.get("role", UserRole.STUDENT),
        created_at=user_doc.get("created_at", datetime.utcnow()),
        last_login=datetime.utcnow()
    )

    return {
        "success": True,
        "message": "Login successful",
        "data": {
            "access_token": access_token,
            "token_type": "bearer",
            "user": user_resp.model_dump(mode="json")
        }
    }


@router.get("/me")
async def get_me(current_user: UserResponse = Depends(get_current_user)):
    return {
        "success": True,
        "message": "Current user retrieved",
        "data": current_user.model_dump(mode="json")
    }
