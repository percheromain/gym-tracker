from pydantic import BaseModel
from datetime import date
from typing import List, Optional

class ExerciseBase(BaseModel):
    name: str
    target_muscle: str

class ExerciseCreate(ExerciseBase):
    pass

class Exercise(ExerciseBase):
    id: int
    class Config:
        from_attributes = True

class SetBase(BaseModel):
    reps: int
    weight: float
    exercise_id: int

class SetCreate(SetBase):
    pass

class Set(SetBase):
    id: int
    workout_id: int
    
    class Config:
        from_attributes = True

class WorkoutBase(BaseModel):
    date: date

class WorkoutCreate(WorkoutBase):
    pass

class Workout(WorkoutBase):
    id: int
    user_id: int
    sets: List[Set] = []
    
    class Config:
        from_attributes = True

class UserBase(BaseModel):
    email: str
    name: str

class UserCreate(UserBase):
    password: str

class User(UserBase):
    id: int
    
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None
