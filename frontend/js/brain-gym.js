import { get, post } from "./api.js";

let currentChallenge = null;
let challengeStartedAt = null;
let submitting = false;

const elements = {
  xp: document.getElementById("brain-xp"),
  points: document.getElementById("brain-points"),
  games: document.getElementById("brain-games"),
  accuracy: document.getElementById("brain-accuracy"),
  streak: document.getElementById("brain-streak"),
  difficulty: document.getElementById("word-difficulty"),
  start: document.getElementById("start-word-game"),
  panel: document.getElementById("word-game-panel"),
  difficultyLabel: document.getElementById("word-game-difficulty"),
  scrambled: document.getElementById("scrambled-word"),
  hint: document.getElementById("word-game-hint"),
  form: document.getElementById("word-answer-form"),
  answer: document.getElementById("word-answer"),
  result: document.getElementById("word-game-result"),
  next: document.getElementById("next-word-game")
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

async function startWordChallenge() {
  elements.start.disabled = true;
  elements.start.textContent = "Loading...";

  try {
    const difficulty = elements.difficulty.value;

    currentChallenge = await post(
      "/brain-gym/word-formation/challenges?difficulty=" + difficulty,
      {}
    );

    challengeStartedAt = Date.now();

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

  if (!currentChallenge || submitting) return;

  const answer = elements.answer.value.trim();

  if (!answer) return;

  submitting = true;

  const timeTaken = Math.floor((Date.now() - challengeStartedAt) / 1000);

  elements.form.querySelector("button").disabled = true;
  elements.answer.disabled = true;
  elements.result.textContent = "Checking your answer...";

  try {
    const result = await post("/brain-gym/word-formation/answer", {
      challenge_id: currentChallenge.challenge_id,
      answer: answer,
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
    submitting = false;
  }
}

export function initializeBrainGym() {
  elements.start.addEventListener("click", startWordChallenge);
  elements.form.addEventListener("submit", submitWordAnswer);
  elements.next.addEventListener("click", startWordChallenge);
}