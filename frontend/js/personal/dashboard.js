const TASKS_KEY = "rose_personal_tasks";
const NOTES_KEY = "rose_personal_notes";
const FOCUS_KEY = "rose_focus_sessions";

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

export function renderDashboardModule(container) {
  const tasks = readStorage(TASKS_KEY, []);
  const notes = readStorage(NOTES_KEY, []);
  const focusSessions = Number(
    localStorage.getItem(FOCUS_KEY) || 0
  );

  const totalTasks = tasks.length;

  const completedTasks = tasks.filter(
    (task) => task.completed
  ).length;

  const pendingTasks = totalTasks - completedTasks;

  const today = new Date().toISOString().slice(0, 10);

  const todayTasks = tasks.filter(
    (task) => !task.completed && task.dueDate === today
  );

  const recentTasks = [...tasks]
    .filter((task) => !task.completed)
    .slice(0, 4);

  const recentNotes = [...notes]
    .sort(
      (a, b) =>
        new Date(b.updatedAt || b.createdAt) -
        new Date(a.updatedAt || a.createdAt)
    )
    .slice(0, 3);

  container.innerHTML = `
    <div class="personal-dashboard">

      <div class="dashboard-welcome">
        <div>
          <span class="personal-eyebrow">YOUR PERSONAL SPACE</span>
          <h2>Welcome to your dashboard.</h2>
          <p>Everything you need to organize your day, in one place.</p>
        </div>
        <span class="dashboard-welcome-icon">✦</span>
      </div>

      <div class="dashboard-stats">

        <article class="dashboard-stat-card">
          <span>✓</span>
          <p>Total Tasks</p>
          <strong>${totalTasks}</strong>
        </article>

        <article class="dashboard-stat-card">
          <span>◷</span>
          <p>Pending Tasks</p>
          <strong>${pendingTasks}</strong>
        </article>

        <article class="dashboard-stat-card">
          <span>✦</span>
          <p>Focus Sessions</p>
          <strong>${focusSessions}</strong>
        </article>

        <article class="dashboard-stat-card">
          <span>✎</span>
          <p>Saved Notes</p>
          <strong>${notes.length}</strong>
        </article>

      </div>

      <div class="dashboard-main-grid">

        <section class="dashboard-panel">
          <div class="dashboard-panel-heading">
            <div>
              <h3>Today's Overview</h3>
              <p>Your productivity at a glance.</p>
            </div>
          </div>

          <div class="dashboard-overview-item">
            <span>Completed tasks</span>
            <strong>${completedTasks}</strong>
          </div>

          <div class="dashboard-overview-item">
            <span>Tasks due today</span>
            <strong>${todayTasks.length}</strong>
          </div>

          <div class="dashboard-overview-item">
            <span>Pending tasks</span>
            <strong>${pendingTasks}</strong>
          </div>

          <button
            type="button"
            class="dashboard-action-button"
            data-dashboard-open="tasks"
          >
            Open Task Manager →
          </button>
        </section>

        <section class="dashboard-panel">
          <div class="dashboard-panel-heading">
            <div>
              <h3>Quick Access</h3>
              <p>Jump into your personal tools.</p>
            </div>
          </div>

          <button
            type="button"
            class="dashboard-quick-link"
            data-dashboard-open="music"
          >
            <span>♫</span>
            <div>
              <strong>Music Library</strong>
              <small>Listen to your music</small>
            </div>
            <b>→</b>
          </button>

          <button
            type="button"
            class="dashboard-quick-link"
            data-dashboard-open="tasks"
          >
            <span>✓</span>
            <div>
              <strong>My Tasks</strong>
              <small>Manage your daily work</small>
            </div>
            <b>→</b>
          </button>

          <button
            type="button"
            class="dashboard-quick-link"
            data-dashboard-open="notes"
          >
            <span>✎</span>
            <div>
              <strong>My Notes</strong>
              <small>Save your ideas</small>
            </div>
            <b>→</b>
          </button>

          <button
            type="button"
            class="dashboard-quick-link"
            data-dashboard-open="focus"
          >
            <span>◷</span>
            <div>
              <strong>Focus Mode</strong>
              <small>Start a productive session</small>
            </div>
            <b>→</b>
          </button>
        </section>

      </div>

      <div class="dashboard-bottom-grid">

        <section class="dashboard-panel">
          <div class="dashboard-panel-heading">
            <div>
              <h3>Pending Tasks</h3>
              <p>Your next things to do.</p>
            </div>
          </div>

          <div class="dashboard-list">
            ${
              recentTasks.length
                ? recentTasks.map((task) => `
                    <div class="dashboard-list-item">
                      <span class="dashboard-list-icon">○</span>
                      <div>
                        <strong>${escapeHTML(task.title || "Untitled task")}</strong>
                        <small>${task.dueDate ? escapeHTML(task.dueDate) : "No due date"}</small>
                      </div>
                    </div>
                  `).join("")
                : `<p class="dashboard-empty">No pending tasks. You're all caught up!</p>`
            }
          </div>
        </section>

        <section class="dashboard-panel">
          <div class="dashboard-panel-heading">
            <div>
              <h3>Recent Notes</h3>
              <p>Your latest saved ideas.</p>
            </div>
          </div>

          <div class="dashboard-list">
            ${
              recentNotes.length
                ? recentNotes.map((note) => `
                    <div class="dashboard-list-item">
                      <span class="dashboard-list-icon">✎</span>
                      <div>
                        <strong>${escapeHTML(note.title || "Untitled note")}</strong>
                        <small>${escapeHTML(note.category || "Personal")}</small>
                      </div>
                    </div>
                  `).join("")
                : `<p class="dashboard-empty">Your saved notes will appear here.</p>`
            }
          </div>
        </section>

      </div>

    </div>
  `;

  container.querySelectorAll("[data-dashboard-open]").forEach(
    (button) => {
      button.addEventListener("click", () => {
        const section = button.dataset.dashboardOpen;

        document.querySelector(
          `[data-personal-section="${section}"]`
        )?.click();
      });
    }
  );
}