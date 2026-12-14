import random
from dataclasses import dataclass


NUMBER_SERIES_BANK = {
    "easy": [
        {
            "sequence": [2, 4, 6, 8, 10],
            "missing_index": 2,
            "answer": 6,
            "hint": "Each number increases by 2.",
        },
        {
            "sequence": [5, 10, 15, 20, 25],
            "missing_index": 3,
            "answer": 20,
            "hint": "Each number increases by 5.",
        },
        {
            "sequence": [1, 3, 5, 7, 9],
            "missing_index": 1,
            "answer": 3,
            "hint": "Look at the odd numbers.",
        },
        {
            "sequence": [3, 6, 9, 12, 15],
            "missing_index": 2,
            "answer": 9,
            "hint": "Each number increases by 3.",
        },
    ],
    "medium": [
        {
            "sequence": [2, 4, 8, 16, 32],
            "missing_index": 3,
            "answer": 16,
            "hint": "Each number is multiplied by 2.",
        },
        {
            "sequence": [1, 4, 9, 16, 25],
            "missing_index": 2,
            "answer": 9,
            "hint": "These are consecutive square numbers.",
        },
        {
            "sequence": [1, 2, 4, 7, 11],
            "missing_index": 2,
            "answer": 4,
            "hint": "The differences increase by 1 each time.",
        },
        {
            "sequence": [3, 6, 12, 24, 48],
            "missing_index": 1,
            "answer": 6,
            "hint": "Each number is multiplied by 2.",
        },
    ],
    "hard": [
        {
            "sequence": [2, 5, 4, 10, 6, 15, 8, 20],
            "missing_index": 4,
            "answer": 6,
            "hint": "Two alternating sequences are mixed together.",
        },
        {
            "sequence": [1, 8, 27, 64, 125],
            "missing_index": 3,
            "answer": 64,
            "hint": "These are consecutive cube numbers.",
        },
        {
            "sequence": [2, 6, 12, 20, 30],
            "missing_index": 2,
            "answer": 12,
            "hint": "Each term is the product of two consecutive integers.",
        },
        {
            "sequence": [1, 2, 6, 24, 120],
            "missing_index": 3,
            "answer": 24,
            "hint": "Each number is multiplied by the next counting number.",
        },
    ],
}


@dataclass
class NumberSeriesChallenge:
    """A generated number series challenge."""

    sequence: list[int | None]
    options: list[int]
    hint: str
    difficulty: str
    answer: int


def create_challenge(difficulty: str) -> NumberSeriesChallenge:
    """Generate a Number Series challenge for the selected difficulty."""

    difficulty = difficulty.lower().strip()

    if difficulty not in NUMBER_SERIES_BANK:
        raise ValueError("Choose easy, medium or hard difficulty.")

    selected = random.choice(NUMBER_SERIES_BANK[difficulty])

    answer = selected["answer"]
    sequence = selected["sequence"].copy()
    sequence[selected["missing_index"]] = None

    # Generate three unique incorrect options.
    offsets = (
        [-3, -2, -1, 1, 2, 3]
        if difficulty == "easy"
        else [-8, -5, -3, -2, 2, 3, 5, 8]
    )

    distractors = {
        answer + offset
        for offset in offsets
        if answer + offset > 0
    }

    wrong_options = random.sample(list(distractors), 3)
    options = wrong_options + [answer]
    random.shuffle(options)

    return NumberSeriesChallenge(
        sequence=sequence,
        options=options,
        hint=selected["hint"],
        difficulty=difficulty,
        answer=answer,
    )