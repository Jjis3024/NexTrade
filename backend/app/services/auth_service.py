from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.repositories.user_repository import UserRepository
from app.schemas.auth import RegisterRequest
from app.core.security import hash_password


class AuthService:

    @staticmethod
    def register(db: Session, user_data: RegisterRequest):

        # Check email
        if UserRepository.get_by_email(db, user_data.email):
            raise HTTPException(
                status_code=400,
                detail="Email already registered"
            )

        # Check username
        if UserRepository.get_by_username(db, user_data.username):
            raise HTTPException(
                status_code=400,
                detail="Username already exists"
            )

        # Hash password & Save user
        user = UserRepository.create(
            db=db,
            full_name=user_data.full_name,
            username=user_data.username,
            email=user_data.email,
            phone=user_data.phone,
            password_hash=hash_password(user_data.password),
        )

        return {
            "success": True,
            "message": "Account created successfully",
            "user": {
                "id": user.id,
                "username": user.username,
                "email": user.email,
            },
        }