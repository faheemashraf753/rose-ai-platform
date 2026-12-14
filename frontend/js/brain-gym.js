import { get, post } from "./api.js";

let currentChallenge = null;
let currentNumberChallenge = null;

let wordChallengeStartedAt = null;
let numberChallengeStartedAt = null;

let wordSubmitting = false;
let numberSubmitting = false;

const elements = {
  xp: document.getElementById("brain-xp"),
  points: document.getElementById("brain-points"),
  games: document.getElementById("brain-games"),
  accuracy: document.getElementById("brain-accuracy"),
  streak: document.getElementById("brain-streak"),

  // Word Formation
  difficulty: document.getElementById("word-difficulty"),
  start: document.getElementById("start-word-game"),
  panel: document.getElementById("word-game-panel"),
  difficultyLabel: document.getElementById("word-game-difficulty"),
  scrambled: document.getElementById("scrambled-word"),
  hint: document.getElementById("word-game-hint"),
  form: document.getElementById("word-answer-form"),
  answer: document.getElementById("word-answer"),
  result: document.getElementById("word-game-result"),
  next: document.getElementById("next-word-game"),

  // Number Series
  numberDifficulty: document.getElementById("number-difficulty"),
  numberStart: document.getElementById("start-number-game"),
  numberPanel: document.getElementById("number-game-panel"),
  numberDifficultyLabel: document.getElementById("number-game-difficulty"),
  sequence: document.getElementById("number-sequence"),
  numberHint: document.getElementById("number-game-hint"),
  options: document.getElementById("number-options"),
  numberResult: document.getElementById("number-game-result"),
  numberNext: document.getElementById("next-number-game")
};

export async function refreshBrainGymProgress() {
  try {
    const progress = await get("/brain-gym/progress");

    elements.xp.textContent = progress.total_xp;
    elements.points.textContent = progress.total_points;
    elements.games.textContent = progress.games_played;
    elements.accuracy.textContent = progress.accuracy + "%";
    elements.streak.textContent = progress.current_streak;
  } catch (error) {
    console.error("Could not load Brain Gym progress:", error);
  }
}

// --------------------------------------------------
// WORD FORMATION
// --------------------------------------------------

async function startWordChallenge() {
  elements.start.disabled = true;
  elements.start.textContent = "Loading...";

  try {
    const difficulty = elements.difficulty.value;

    currentChallenge = await post(
      "/brain-gym/word-formation/challenges?difficulty=" + difficulty,
      {}
    );

    wordChallengeStartedAt = Date.now();

    elements.panel.hidden = false;
    elements.difficultyLabel.textContent =
      difficulty.charAt(0).toUpperCase() + difficulty.slice(1) + " Challenge";

    elements.scrambled.textContent = currentChallenge.scrambled_word;
    elements.hint.textContent = currentChallenge.hint;

    elements.answer.value = "";
    elements.answer.disabled = false;
    elements.result.textContent = "";
    elements.next.hidden = true;

    elements.form.querySelector("button").disabled = false;

    elements.panel.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });

    elements.answer.focus();

  } catch (error) {
    alert(error.message);
  } finally {
    elements.start.disabled = false;
    elements.start.textContent = "Start Challenge →";
  }
}

async function submitWordAnswer(event) {
  event.preventDefault();

  if (!currentChallenge || wordSubmitting) return;

  const answer = elements.answer.value.trim();

  if (!answer) return;

  wordSubmitting = true;

  const timeTaken = Math.floor(
    (Date.now() - wordChallengeStartedAt) / 1000
  );

  elements.form.querySelector("button").disabled = true;
  elements.answer.disabled = true;
  elements.result.textContent = "Checking your answer...";

  try {
    const result = await post("/brain-gym/word-formation/answer", {
      challenge_id: currentChallenge.challenge_id,
      answer,
      time_taken_seconds: timeTaken
    });

    elements.result.textContent = result.correct
      ? "✓ " + result.message + " You earned " + result.points_earned + " points!"
      : "✗ " + result.message + " Correct answer: " + result.correct_answer;

    elements.next.hidden = false;

    await refreshBrainGymProgress();

  } catch (error) {
    elements.result.textContent = error.message;
    elements.answer.disabled = false;
    elements.form.querySelector("button").disabled = false;
  } finally {
    wordSubmitting = false;
  }
}

// --------------------------------------------------
// NUMBER SERIES
// --------------------------------------------------

async function startNumberChallenge() {
  elements.numberStart.disabled = true;
  elements.numberStart.textContent = "Loading...";

  try {
    const difficulty = elements.numberDifficulty.value;

    currentNumberChallenge = await post(
      "/brain-gym/number-series/challenges?difficulty=" + difficulty,
      {}
    );

    numberChallengeStartedAt = Date.now();

    elements.numberPanel.hidden = false;

    elements.numberDifficultyLabel.textContent =
      difficulty.charAt(0).toUpperCase() + difficulty.slice(1) + " Challenge";

    elements.sequence.replaceChildren();

    currentNumberChallenge.sequence.forEach((number) => {
      const item = document.createElement("span");
      item.className = "number-sequence-item";

      if (number === null) {
        item.classList.add("missing");
        item.textContent = "?";
      } else {
        item.textContent = number;
      }

      elements.sequence.appendChild(item);
    });

    elements.numberHint.textContent = currentNumberChallenge.hint;
    elements.options.replaceChildren();
    elements.numberResult.textContent = "";
    elements.numberNext.hidden = true;

    currentNumberChallenge.options.forEach((option) => {
      const button = document.createElement("button");

      button.type = "button";
      button.className = "number-option-button";
      button.textContent = option;

      button.addEventListener("click", () => {
        submitNumberAnswer(option);
      });

      elements.options.appendChild(button);
    });

    elements.numberPanel.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });

  } catch (error) {
    alert(error.message);
  } finally {
    elements.numberStart.disabled = false;
    elements.numberStart.textContent = "Start Challenge →";
  }
}

async function submitNumberAnswer(answer) {
  if (!currentNumberChallenge || numberSubmitting) return;

  numberSubmitting = true;

  const timeTaken = Math.floor(
    (Date.now() - numberChallengeStartedAt) / 1000
  );

  const optionButtons = elements.options.querySelectorAll("button");

  optionButtons.forEach((button) => {
    button.disabled = true;
  });

  elements.numberResult.textContent = "Checking your answer...";

  try {
    const result = await post("/brain-gym/number-series/answer", {
      challenge_id: currentNumberChallenge.challenge_id,
      answer: Number(answer),
      time_taken_seconds: timeTaken
    });

    elements.numberResult.textContent = result.correct
      ? "✓ " + result.message + " You earned " + result.points_earned + " points!"
      : "✗ " + result.message + " Correct answer: " + result.correct_answer;

    elements.numberNext.hidden = false;

    await refreshBrainGymProgress();

  } catch (error) {
    elements.numberResult.textContent = error.message;

    optionButtons.forEach((button) => {
      button.disabled = false;
    });
  } finally {
    numberSubmitting = false;
  }
}

// --------------------------------------------------
// INITIALIZATION
// --------------------------------------------------

export function initializeBrainGym() {
  elements.start.addEventListener("click", startWordChallenge);
  elements.form.addEventListener("submit", submitWordAnswer);
  elements.next.addEventListener("click", startWordChallenge);

  elements.numberStart.addEventListener("click", startNumberChallenge);
  elements.numberNext.addEventListener("click", startNumberChallenge);
}