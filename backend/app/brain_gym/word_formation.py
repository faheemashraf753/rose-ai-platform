"""Core logic for the ROSE Brain Gym Word Formation game."""

import random
from dataclasses import dataclass


WORD_BANK = {
    "easy": [
        {"word": "APPLE", "hint": "A fruit that keeps the doctor away."},
        {"word": "BRAIN", "hint": "The organ responsible for thinking."},
        {"word": "CHAIR", "hint": "You sit on this."},
        {"word": "PLANT", "hint": "A living thing that grows in soil."},
        {"word": "WATER", "hint": "You need this to survive."},
    ],
    "medium": [
        {"word": "PYTHON", "hint": "A popular programming language."},
        {"word": "PLANET", "hint": "A celestial body that orbits a star."},
        {"word": "GARDEN", "hint": "A place where flowers and plants grow."},
        {"word": "PUZZLE", "hint": "A problem that requires thinking to solve."},
        {"word": "ENERGY", "hint": "The ability to do work."},
    ],
    "hard": [
        {"word": "KNOWLEDGE", "hint": "Information and understanding gained through learning."},
        {"word": "CREATIVITY", "hint": "The ability to produce original ideas."},
        {"word": "ALGORITHM", "hint": "A step-by-step procedure for solving a problem."},
        {"word": "DISCOVERY", "hint": "Finding something previously unknown."},
        {"word": "INTELLIGENCE", "hint": "The ability to learn, understand and reason."},
    ],
}


@dataclass
class WordChallenge:
    """A generated challenge with its answer kept on the backend."""

    scrambled_word: str
    hint: str
    difficulty: str
    answer: str


def create_challenge(difficulty: str) -> WordChallenge:
    """Generate a random word challenge for the selected difficulty."""

    difficulty = difficulty.lower().strip()

    if difficulty not in WORD_BANK:
        raise ValueError("Choose easy, medium or hard difficulty.")

    selected = random.choice(WORD_BANK[difficulty])
    answer = selected["word"]

    letters = list(answer)

    # Shuffle until the scrambled word differs from the original.
    for _ in range(10):
        random.shuffle(letters)
        scrambled = "".join(letters)
        if scrambled != answer:
            break

    return WordChallenge(
        scrambled_word=scrambled,
        hint=selected["hint"],
        difficulty=difficulty,
        answer=answer,
    )


def check_answer(user_answer: str, correct_answer: str) -> bool:
    """Check an answer without considering letter case or extra spaces."""

    return user_answer.strip().upper() == correct_answer.upper()