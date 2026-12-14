const STORAGE_KEY = "rose_focus_sessions";

let timerInterval = null;
let remainingSeconds = 25 * 60;
let selectedMode = "focus";
let isRunning = false;
let completedSessions = 0;

const modes = {
  focus: {
    label: "Focus Time",
    duration: 25 * 60
  },
  short: {
    label: "Short Break",
    duration: 5 * 60
  },
  long: {
    label: "Long Break",
    duration: 15 * 60
  }
};

function loadSessions() {
  completedSessions = Number(
    localStorage.getItem(STORAGE_KEY) || 0
  );
}

function saveSessions() {
  localStorage.setItem(STORAGE_KEY, completedSessions);
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`;
}

function updateTimerDisplay(container) {
  const display = container.querySelector("#focus-timer");
  const label = container.querySelector("#focus-mode-label");
  const progress = container.querySelector("#focus-progress");
  const sessions = container.querySelector("#focus-sessions");

  if (!display) return;

  display.textContent = formatTime(remainingSeconds);
  label.textContent = modes[selectedMode].label;
  sessions.textContent = completedSessions;

  const total = modes[selectedMode].duration;
  const percentage = ((total - remainingSeconds) / total) * 100;

  progress.style.width = `${percentage}%`;

  document.title = isRunning
    ? `${formatTime(remainingSeconds)} - ROSE Focus`
    : "ROSE | Your AI workspace";
}

function stopTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
  isRunning = false;
}

function selectMode(mode, container) {
  if (!modes[mode]) return;

  stopTimer();

  selectedMode = mode;
  remainingSeconds = modes[mode].duration;

  const startButton = container.querySelector("#focus-start");
  startButton.textContent = "Start Focus";

  container.querySelectorAll("[data-focus-mode]").forEach((button) => {
    button.classList.toggle(
      "is-active",
      button.dataset.focusMode === mode
    );
  });

  updateTimerDisplay(container);
}

function startTimer(container) {
  if (isRunning) return;

  isRunning = true;

  container.querySelector("#focus-start").textContent = "Pause";

  timerInterval = setInterval(() => {
    if (remainingSeconds > 0) {
      remainingSeconds -= 1;
      updateTimerDisplay(container);
      return;
    }

    stopTimer();

    if (selectedMode === "focus") {
      completedSessions += 1;
      saveSessions();
    }

    updateTimerDisplay(container);

    container.querySelector("#focus-start").textContent = "Start Again";

    alert(
      selectedMode === "focus"
        ? "Focus session completed! Time for a break."
        : "Break completed! Ready for another session?"
    );
  }, 1000);
}

export function renderFocusMode(container) {
  stopTimer();
  loadSessions();

  selectedMode = "focus";
  remainingSeconds = modes.focus.duration;

  container.innerHTML = `
    <div class="focus-workspace">

      <div class="focus-intro">
        <span class="focus-eyebrow">STAY PRODUCTIVE</span>
        <h2>One task at a time.</h2>
        <p>Focus on what matters. Take breaks when you need them.</p>
      </div>

      <div class="focus-timer-card">

        <div class="focus-mode-options">
          <button
            type="button"
            class="is-active"
            data-focus-mode="focus"
          >Focus · 25 min</button>

          <button
            type="button"
            data-focus-mode="short"
          >Short Break · 5 min</button>

          <button
            type="button"
            data-focus-mode="long"
          >Long Break · 15 min</button>
        </div>

        <div class="focus-timer-display">
          <span id="focus-mode-label">Focus Time</span>
          <strong id="focus-timer">25:00</strong>
        </div>

        <div class="focus-progress-track">
          <div id="focus-progress"></div>
        </div>

        <div class="focus-controls">
          <button type="button" id="focus-start">
            Start Focus
          </button>

          <button type="button" id="focus-reset">
            Reset
          </button>
        </div>

        <div class="focus-session-info">
          <span>Completed focus sessions</span>
          <strong id="focus-sessions">${completedSessions}</strong>
        </div>

      </div>

      <div class="focus-tip-card">
        <span>✦</span>
        <div>
          <h3>Today's reminder</h3>
          <p>Small, consistent efforts lead to meaningful progress.</p>
        </div>
      </div>

    </div>
  `;

  container.querySelectorAll("[data-focus-mode]").forEach((button) => {
    button.addEventListener("click", () => {
      selectMode(button.dataset.focusMode, container);
    });
  });

  container.querySelector("#focus-start").addEventListener("click", () => {
    if (isRunning) {
      stopTimer();
      container.querySelector("#focus-start").textContent = "Resume";
      return;
    }

    startTimer(container);
  });

  container.querySelector("#focus-reset").addEventListener("click", () => {
    stopTimer();
    remainingSeconds = modes[selectedMode].duration;
    container.querySelector("#focus-start").textContent = "Start Focus";
    updateTimerDisplay(container);
  });

  updateTimerDisplay(container);
}