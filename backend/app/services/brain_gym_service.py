"""Database operations for ROSE Brain Gym."""

import json
import uuid
from datetime import date, timedelta

from app.brain_gym.word_formation import create_challenge
from app.database.connection import database_cursor


class ChallengeNotFoundError(ValueError):
    """Raised when a requested challenge does not exist."""


class ChallengeAlreadyAttemptedError(ValueError):
    """Raised when a player submits an answer twice."""


def create_word_challenge(difficulty: str) -> dict:
    """Generate and save a Word Formation challenge."""

    challenge = create_challenge(difficulty)
    challenge_id = str(uuid.uuid4())

    public_data = {
        "scrambled_word": challenge.scrambled_word,
        "hint": challenge.hint,
    }

    with database_cursor(commit=True) as cursor:
        cursor.execute(
            """
            INSERT INTO brain_gym_challenges
                (challenge_id, game_type, difficulty, challenge_data, answer)
            VALUES (%s, %s, %s, %s, %s)
            """,
            (
                challenge_id,
                "word_formation",
                challenge.difficulty,
                json.dumps(public_data),
                challenge.answer,
            ),
        )

    return {
        "challenge_id": challenge_id,
        "game_type": "word_formation",
        "difficulty": challenge.difficulty,
        **public_data,
    }


def submit_word_answer(
    challenge_id: str,
    user_answer: str,
    time_taken_seconds: int | None = None,
) -> dict:
    """Validate an answer and update the player's progress."""

    if not user_answer.strip():
        raise ValueError("Answer cannot be blank.")

    with database_cursor(commit=True) as cursor:
        cursor.execute(
            """
            SELECT answer, difficulty
            FROM brain_gym_challenges
            WHERE challenge_id = %s
              AND game_type = 'word_formation'
            """,
            (challenge_id,),
        )
        challenge = cursor.fetchone()

        if challenge is None:
            raise ChallengeNotFoundError("Challenge not found.")

        cursor.execute(
            """
            SELECT attempt_id
            FROM brain_gym_attempts
            WHERE profile_key = 'local'
              AND challenge_id = %s
            """,
            (challenge_id,),
        )

        if cursor.fetchone() is not None:
            raise ChallengeAlreadyAttemptedError(
                "You have already attempted this challenge."
            )

        is_correct = (
            user_answer.strip().upper() == challenge["answer"].upper()
        )

        points_by_difficulty = {
            "easy": 10,
            "medium": 20,
            "hard": 30,
        }

        points = points_by_difficulty[challenge["difficulty"]] if is_correct else 0

        cursor.execute(
            """
            INSERT INTO brain_gym_attempts (
                profile_key,
                challenge_id,
                submitted_answer,
                is_correct,
                points_earned,
                time_taken_seconds
            )
            VALUES ('local', %s, %s, %s, %s, %s)
            """,
            (
                challenge_id,
                user_answer.strip()[:255],
                is_correct,
                points,
                time_taken_seconds,
            ),
        )

        cursor.execute(
            """
            SELECT current_streak, longest_streak, last_played_date
            FROM brain_gym_profiles
            WHERE profile_key = 'local'
            FOR UPDATE
            """
        )
        profile = cursor.fetchone()

        today = date.today()
        current_streak = profile["current_streak"]
        longest_streak = profile["longest_streak"]
        last_played = profile["last_played_date"]

        if last_played != today:
            if last_played == today - timedelta(days=1):
                current_streak += 1
            else:
                current_streak = 1

        longest_streak = max(longest_streak, current_streak)

        cursor.execute(
            """
            UPDATE brain_gym_profiles
            SET total_xp = total_xp + %s,
                total_points = total_points + %s,
                games_played = games_played + 1,
                correct_answers = correct_answers + %s,
                current_streak = %s,
                longest_streak = %s,
                last_played_date = %s
            WHERE profile_key = 'local'
            """,
            (
                points,
                points,
                int(is_correct),
                current_streak,
                longest_streak,
                today,
            ),
        )

    return {
        "correct": is_correct,
        "points_earned": points,
        "correct_answer": challenge["answer"],
        "message": "Correct answer!" if is_correct else "Not quite. Try another challenge!",
    }


def get_player_progress() -> dict:
    """Retrieve the local player's Brain Gym progress."""

    with database_cursor() as cursor:
        cursor.execute(
            """
            SELECT total_xp, total_points, games_played,
                   correct_answers, current_streak, longest_streak
            FROM brain_gym_profiles
            WHERE profile_key = 'local'
            """
        )
        profile = cursor.fetchone()

    if profile is None:
        raise RuntimeError("Brain Gym player profile was not found.")

    accuracy = (
        round(profile["correct_answers"] / profile["games_played"] * 100, 2)
        if profile["games_played"]
        else 0
    )

    return {
        **profile,
        "accuracy": accuracy,
    }

"""API routes for ROSE Brain Gym."""

from typing import Literal

from fastapi import APIRouter, HTTPException, Query

from app.models.schemas import (
    BrainGymProgressResponse,
    WordAnswerRequest,
    WordAnswerResponse,
    WordChallengeResponse,
)
from app.services.brain_gym_service import (
    ChallengeAlreadyAttemptedError,
    ChallengeNotFoundError,
    create_word_challenge,
    get_player_progress,
    submit_word_answer,
)

router = APIRouter()


@router.post(
    "/brain-gym/word-formation/challenges",
    response_model=WordChallengeResponse,
)
def generate_word_challenge(
    difficulty: Literal["easy", "medium", "hard"] = Query(default="easy"),
):
    try:
        return create_word_challenge(difficulty)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@router.post(
    "/brain-gym/word-formation/answer",
    response_model=WordAnswerResponse,
)
def check_word_answer(request: WordAnswerRequest):
    try:
        return submit_word_answer(
            challenge_id=request.challenge_id,
            user_answer=request.answer,
            time_taken_seconds=request.time_taken_seconds,
        )
    except ChallengeNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except ChallengeAlreadyAttemptedError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@router.get(
    "/brain-gym/progress",
    response_model=BrainGymProgressResponse,
)
def read_brain_gym_progress():
    return get_player_progress()

def create_number_series_challenge(difficulty: str) -> dict:
    """Generate and save a Number Series challenge."""

    from app.brain_gym.number_series import create_challenge

    challenge = create_challenge(difficulty)
    challenge_id = str(uuid.uuid4())

    public_data = {
        "sequence": challenge.sequence,
        "options": challenge.options,
        "hint": challenge.hint,
    }

    with database_cursor(commit=True) as cursor:
        cursor.execute(
            """
            INSERT INTO brain_gym_challenges
                (challenge_id, game_type, difficulty, challenge_data, answer)
            VALUES (%s, %s, %s, %s, %s)
            """,
            (
                challenge_id,
                "number_series",
                challenge.difficulty,
                json.dumps(public_data),
                str(challenge.answer),
            ),
        )

    return {
        "challenge_id": challenge_id,
        "game_type": "number_series",
        "difficulty": challenge.difficulty,
        **public_data,
    }


def submit_number_series_answer(
    challenge_id: str,
    user_answer: int,
    time_taken_seconds: int | None = None,
) -> dict:
    """Validate a Number Series answer and update player progress."""

    with database_cursor(commit=True) as cursor:
        cursor.execute(
            """
            SELECT answer, difficulty
            FROM brain_gym_challenges
            WHERE challenge_id = %s
              AND game_type = 'number_series'
            """,
            (challenge_id,),
        )
        challenge = cursor.fetchone()

        if challenge is None:
            raise ChallengeNotFoundError("Challenge not found.")

        cursor.execute(
            """
            SELECT attempt_id
            FROM brain_gym_attempts
            WHERE profile_key = 'local'
              AND challenge_id = %s
            """,
            (challenge_id,),
        )

        if cursor.fetchone() is not None:
            raise ChallengeAlreadyAttemptedError(
                "You have already attempted this challenge."
            )

        is_correct = user_answer == int(challenge["answer"])

        points_by_difficulty = {
            "easy": 10,
            "medium": 20,
            "hard": 30,
        }

        points = (
            points_by_difficulty[challenge["difficulty"]]
            if is_correct else 0
        )

        cursor.execute(
            """
            INSERT INTO brain_gym_attempts (
                profile_key,
                challenge_id,
                submitted_answer,
                is_correct,
                points_earned,
                time_taken_seconds
            )
            VALUES ('local', %s, %s, %s, %s, %s)
            """,
            (
                challenge_id,
                str(user_answer),
                is_correct,
                points,
                time_taken_seconds,
            ),
        )

        cursor.execute(
            """
            SELECT current_streak, longest_streak, last_played_date
            FROM brain_gym_profiles
            WHERE profile_key = 'local'
            FOR UPDATE
            """
        )
        profile = cursor.fetchone()

        today = date.today()
        current_streak = profile["current_streak"]
        longest_streak = profile["longest_streak"]
        last_played = profile["last_played_date"]

        if last_played != today:
            if last_played == today - timedelta(days=1):
                current_streak += 1
            else:
                current_streak = 1

        longest_streak = max(longest_streak, current_streak)

        cursor.execute(
            """
            UPDATE brain_gym_profiles
            SET total_xp = total_xp + %s,
                total_points = total_points + %s,
                games_played = games_played + 1,
                correct_answers = correct_answers + %s,
                current_streak = %s,
                longest_streak = %s,
                last_played_date = %s
            WHERE profile_key = 'local'
            """,
            (
                points,
                points,
                int(is_correct),
                current_streak,
                longest_streak,
                today,
            ),
        )

    return {
        "correct": is_correct,
        "points_earned": points,
        "correct_answer": str(challenge["answer"]),
        "message": (
            "Correct answer!"
            if is_correct
            else "Not quite. Try another challenge!"
        ),
    }