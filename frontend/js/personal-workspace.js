import { renderMusicLibrary } from "./personal/music-library.js";
import { renderTasksModule } from "./personal/tasks.js";
import { renderNotesModule } from "./personal/notes.js";
import { renderFocusMode } from "./personal/focus-mode.js";
import { renderDashboardModule } from "./personal/dashboard.js";

const personalSections = {
  dashboard: {
    title: "My Dashboard",
    subtitle: "Your personal space at a glance."
  },
  music: {
    title: "Music Library",
    subtitle: "Your music, your playlists, your space."
  },
  tasks: {
    title: "My Tasks",
    subtitle: "Organize your day and get things done."
  },
  notes: {
    title: "My Notes",
    subtitle: "Keep your thoughts and ideas in one place."
  },
  focus: {
    title: "Focus Mode",
    subtitle: "Make time for what matters."
  }
};

let currentPersonalSection = null;

function createPersonalWorkspace() {
  const main = document.querySelector(".main-content");

  if (!main) {
    console.error("ROSE: Main content container not found.");
    return;
  }

  if (document.getElementById("personal-workspace-view")) return;

  const view = document.createElement("section");
  view.className = "page-view personal-workspace-view";
  view.id = "personal-workspace-view";
  view.hidden = true;

  view.innerHTML = `
    <div class="personal-workspace-header">
      <div>
        <span class="personal-eyebrow">YOUR SPACE</span>
        <h1 id="personal-page-title">My Dashboard</h1>
        <p id="personal-page-subtitle">
          Your personal space at a glance.
        </p>
      </div>
    </div>

    <div
      class="personal-workspace-content"
      id="personal-workspace-content"
    ></div>
  `;

  main.appendChild(view);
}

async function openPersonalSection(section) {
  const config = personalSections[section];

  if (!config) return;

  const personalView = document.getElementById(
    "personal-workspace-view"
  );

  if (!personalView) return;

  document.querySelectorAll(".page-view").forEach((view) => {
    view.hidden = true;
  });

  personalView.hidden = false;

  document.getElementById("personal-page-title").textContent =
    config.title;

  document.getElementById("personal-page-subtitle").textContent =
    config.subtitle;

  document.querySelectorAll(".nav-item").forEach((item) => {
    item.classList.remove("is-active");
  });

  const activeButton = document.querySelector(
    `[data-personal-section="${section}"]`
  );

  if (activeButton) {
    activeButton.classList.add("is-active");
  }

  const content = document.getElementById(
    "personal-workspace-content"
  );

  if (section === "dashboard") {
    renderDashboardModule(content);
  } else if (section === "music") {
    if (currentPersonalSection !== "music") {
      await renderMusicLibrary(content);
    }
  } else if (section === "tasks") {
    renderTasksModule(content);
  } else if (section === "notes") {
    renderNotesModule(content);
  } else if (section === "focus") {
    renderFocusMode(content);
  }

  currentPersonalSection = section;
}

function initializePersonalWorkspace() {
  createPersonalWorkspace();

  document.querySelectorAll("[data-personal-section]").forEach(
    (button) => {
      button.addEventListener("click", () => {
        openPersonalSection(button.dataset.personalSection);
      });
    }
  );
}

initializePersonalWorkspace();