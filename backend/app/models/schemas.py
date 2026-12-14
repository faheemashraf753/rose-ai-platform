"""Validated API request and response shapes."""
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    assistant_id: str = Field(min_length=1, max_length=80)
    message: str = Field(min_length=1, max_length=10000)
    conversation_id: str | None = Field(default=None, max_length=36)


class ChatResponse(BaseModel):
    conversation_id: str
    assistant_id: str
    title: str
    message: str
    created_at: datetime


class AssistantResponse(BaseModel):
    id: str
    name: str
    description: str
    capabilities: list[str]
    available: bool
    icon: str


class ConversationSummary(BaseModel):
    id: str
    assistant_id: str
    assistant_name: str
    title: str
    created_at: datetime
    updated_at: datetime


class ConversationDetail(BaseModel):
    id: str
    assistant_id: str
    assistant_name: str
    title: str
    created_at: datetime
    updated_at: datetime


class MessageResponse(BaseModel):
    id: int
    role: Literal["user", "assistant"]
    content: str
    created_at: datetime
class WordChallengeResponse(BaseModel):
    challenge_id: str
    game_type: str
    difficulty: Literal["easy", "medium", "hard"]
    scrambled_word: str
    hint: str


class WordAnswerRequest(BaseModel):
    challenge_id: str = Field(min_length=36, max_length=36)
    answer: str = Field(min_length=1, max_length=255)
    time_taken_seconds: int | None = Field(default=None, ge=0, le=86400)


class WordAnswerResponse(BaseModel):
    correct: bool
    points_earned: int
    correct_answer: str
    message: str


class BrainGymProgressResponse(BaseModel):
    total_xp: int
    total_points: int
    games_played: int
    correct_answers: int
    current_streak: int
    longest_streak: int
    accuracy: float

class NumberSeriesChallengeResponse(BaseModel):
    challenge_id: str
    game_type: str
    difficulty: Literal["easy", "medium", "hard"]
    sequence: list[int | None]
    options: list[int]
    hint: str


class NumberSeriesAnswerRequest(BaseModel):
    challenge_id: str = Field(min_length=36, max_length=36)
    answer: int
    time_taken_seconds: int | None = Field(default=None, ge=0, le=86400)