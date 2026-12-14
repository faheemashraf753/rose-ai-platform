"""API routes for ROSE Brain Gym."""

from typing import Literal

from fastapi import APIRouter, HTTPException, Query

from app.models.schemas import (
    BrainGymProgressResponse,
    NumberSeriesAnswerRequest,
    NumberSeriesChallengeResponse,
    WordAnswerRequest,
    WordAnswerResponse,
    WordChallengeResponse,
)

from app.services.brain_gym_service import (
    ChallengeAlreadyAttemptedError,
    ChallengeNotFoundError,
    create_number_series_challenge,
    create_word_challenge,
    get_player_progress,
    submit_number_series_answer,
    submit_word_answer,
)

router = APIRouter()


# --------------------------------------------------
# WORD FORMATION
# --------------------------------------------------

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


# --------------------------------------------------
# NUMBER SERIES
# --------------------------------------------------

@router.post(
    "/brain-gym/number-series/challenges",
    response_model=NumberSeriesChallengeResponse,
)
def generate_number_series_challenge(
    difficulty: Literal["easy", "medium", "hard"] = Query(default="easy"),
):
    try:
        return create_number_series_challenge(difficulty)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@router.post(
    "/brain-gym/number-series/answer",
    response_model=WordAnswerResponse,
)
def check_number_series_answer(request: NumberSeriesAnswerRequest):
    try:
        return submit_number_series_answer(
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


# --------------------------------------------------
# PLAYER PROGRESS
# --------------------------------------------------

@router.get(
    "/brain-gym/progress",
    response_model=BrainGymProgressResponse,
)
def read_brain_gym_progress():
    return get_player_progress()