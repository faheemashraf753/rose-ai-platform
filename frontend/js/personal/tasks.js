/* =========================================
   ROSE PERSONAL TASK MANAGER
   LocalStorage-based task management
========================================= */

const TASK_STORAGE_KEY = "rose_personal_tasks";

function loadTasks() {
  try {
    return JSON.parse(localStorage.getItem(TASK_STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveTasks(tasks) {
  localStorage.setItem(TASK_STORAGE_KEY, JSON.stringify(tasks));
}

function createTaskInterface(container) {
  container.innerHTML = `
    <div class="tasks-workspace">

      <div class="tasks-overview">
        <div class="task-stat-card">
          <span>Total Tasks</span>
          <strong id="task-total">0</strong>
        </div>
        <div class="task-stat-card">
          <span>Completed</span>
          <strong id="task-completed">0</strong>
        </div>
        <div class="task-stat-card">
          <span>Pending</span>
          <strong id="task-pending">0</strong>
        </div>
      </div>

      <form id="task-form" class="task-form">
        <input
          id="task-title-input"
          type="text"
          placeholder="What do you need to do?"
          maxlength="120"
          required
        >

        <select id="task-priority">
          <option value="normal">Normal priority</option>
          <option value="high">High priority</option>
          <option value="low">Low priority</option>
        </select>

        <input
          id="task-due-date"
          type="date"
          aria-label="Task due date"
        >

        <button type="submit">+ Add Task</button>
      </form>

      <div class="tasks-toolbar">
        <h2>Your Tasks</h2>

        <select id="task-filter" aria-label="Filter tasks">
          <option value="all">All Tasks</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      <div id="task-list" class="task-list"></div>

    </div>
  `;
}

function renderTasks(container, tasks) {
  const list = container.querySelector("#task-list");
  const filter = container.querySelector("#task-filter").value;

  const filteredTasks = tasks.filter((task) => {
    if (filter === "pending") return !task.completed;
    if (filter === "completed") return task.completed;
    return true;
  });

  if (!filteredTasks.length) {
    list.innerHTML = `
      <div class="task-empty-state">
        <span>✓</span>
        <h3>No tasks here</h3>
        <p>Add a task to start organizing your day.</p>
      </div>
    `;
    return;
  }

  list.innerHTML = filteredTasks.map((task) => `
    <article class="task-item ${task.completed ? "task-done" : ""}">
      <button
        class="task-check ${task.completed ? "checked" : ""}"
        type="button"
        data-task-toggle="${task.id}"
        aria-label="${task.completed ? "Mark incomplete" : "Mark complete"}"
      >${task.completed ? "✓" : ""}</button>

      <div class="task-item-details">
        <strong>${escapeTaskHTML(task.title)}</strong>
        <div class="task-item-meta">
          <span class="task-priority priority-${task.priority}">
            ${task.priority} priority
          </span>
          ${task.dueDate ? `<span>Due: ${escapeTaskHTML(task.dueDate)}</span>` : ""}
        </div>
      </div>

      <button
        class="task-delete"
        type="button"
        data-task-delete="${task.id}"
        aria-label="Delete task"
      >×</button>
    </article>
  `).join("");
}

function escapeTaskHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

function updateTaskStats(container, tasks) {
  const completed = tasks.filter((task) => task.completed).length;

  container.querySelector("#task-total").textContent = tasks.length;
  container.querySelector("#task-completed").textContent = completed;
  container.querySelector("#task-pending").textContent =
    tasks.length - completed;
}

export function renderTasksModule(container) {
  createTaskInterface(container);

  let tasks = loadTasks();

  function refresh() {
    updateTaskStats(container, tasks);
    renderTasks(container, tasks);
  }

  container.querySelector("#task-form").addEventListener("submit", (event) => {
    event.preventDefault();

    const titleInput = container.querySelector("#task-title-input");
    const priorityInput = container.querySelector("#task-priority");
    const dueDateInput = container.querySelector("#task-due-date");

    const title = titleInput.value.trim();

    if (!title) return;

    tasks.unshift({
      id: Date.now() + Math.random(),
      title,
      priority: priorityInput.value,
      dueDate: dueDateInput.value,
      completed: false,
      createdAt: new Date().toISOString()
    });

    saveTasks(tasks);

    titleInput.value = "";
    priorityInput.value = "normal";
    dueDateInput.value = "";

    refresh();
  });

  container.querySelector("#task-filter").addEventListener("change", refresh);

  container.querySelector("#task-list").addEventListener("click", (event) => {
    const toggleButton = event.target.closest("[data-task-toggle]");
    const deleteButton = event.target.closest("[data-task-delete]");

    if (toggleButton) {
      const id = Number(toggleButton.dataset.taskToggle);

      tasks = tasks.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      );

      saveTasks(tasks);
      refresh();
    }

    if (deleteButton) {
      const id = Number(deleteButton.dataset.taskDelete);

      tasks = tasks.filter((task) => task.id !== id);

      saveTasks(tasks);
      refresh();
    }
  });

  refresh();
}