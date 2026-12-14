const STORAGE_KEY = "rose_personal_notes";

let notes = [];
let activeFilter = "all";
let searchQuery = "";

function loadNotes() {
  try {
    notes = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    notes = [];
  }
}

function saveNotes() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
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

function renderNotes(container) {
  const filteredNotes = notes
    .filter((note) => {
      const matchesFilter =
        activeFilter === "all" ||
        (activeFilter === "pinned" && note.pinned) ||
        note.category === activeFilter;

      const matchesSearch =
        `${note.title} ${note.content} ${note.category}`
          .toLowerCase()
          .includes(searchQuery);

      return matchesFilter && matchesSearch;
    })
    .sort((a, b) => Number(b.pinned) - Number(a.pinned));

  container.innerHTML = `
    <div class="notes-workspace">

      <div class="notes-toolbar">
        <input
          type="search"
          id="notes-search"
          placeholder="Search your notes..."
          value="${escapeHTML(searchQuery)}"
        >

        <select id="notes-filter">
          <option value="all">All Notes</option>
          <option value="pinned">Pinned Notes</option>
          <option value="Personal">Personal</option>
          <option value="Work">Work</option>
          <option value="Ideas">Ideas</option>
          <option value="Study">Study</option>
        </select>
      </div>

      <form class="note-editor" id="note-form">
        <input
          type="text"
          id="note-title"
          placeholder="Give your note a title..."
          maxlength="100"
          required
        >

        <select id="note-category">
          <option value="Personal">Personal</option>
          <option value="Work">Work</option>
          <option value="Ideas">Ideas</option>
          <option value="Study">Study</option>
        </select>

        <textarea
          id="note-content"
          placeholder="Write your thoughts here..."
          rows="5"
          required
        ></textarea>

        <button type="submit" id="note-save-button">
          Save Note
        </button>
      </form>

      <div class="notes-heading">
        <h2>Your Notes</h2>
        <span>${filteredNotes.length} notes</span>
      </div>

      <div class="notes-grid">
        ${
          filteredNotes.length
            ? filteredNotes.map((note) => `
              <article class="note-card">
                <div class="note-card-top">
                  <span class="note-category">
                    ${escapeHTML(note.category)}
                  </span>

                  <button
                    type="button"
                    class="note-pin"
                    data-action="pin"
                    data-id="${note.id}"
                    aria-label="${note.pinned ? "Unpin" : "Pin"} note"
                  >
                    ${note.pinned ? "★" : "☆"}
                  </button>
                </div>

                <h3>${escapeHTML(note.title)}</h3>

                <p>${escapeHTML(note.content).replace(/\n/g, "<br>")}</p>

                <div class="note-card-footer">
                  <span>
                    ${new Date(note.updatedAt).toLocaleDateString()}
                  </span>

                  <div>
                    <button
                      type="button"
                      data-action="edit"
                      data-id="${note.id}"
                    >Edit</button>

                    <button
                      type="button"
                      data-action="delete"
                      data-id="${note.id}"
                    >Delete</button>
                  </div>
                </div>
              </article>
            `).join("")
            : `<div class="notes-empty-state">
                <span>✎</span>
                <h3>No notes found</h3>
                <p>Create a note to keep your ideas organized.</p>
              </div>`
        }
      </div>

    </div>
  `;

  container.querySelector("#notes-search").addEventListener(
    "input",
    (event) => {
      searchQuery = event.target.value.toLowerCase();
      renderNotes(container);
      const search = container.querySelector("#notes-search");
      search.focus();
      search.setSelectionRange(search.value.length, search.value.length);
    }
  );

  container.querySelector("#notes-filter").value = activeFilter;

  container.querySelector("#notes-filter").addEventListener(
    "change",
    (event) => {
      activeFilter = event.target.value;
      renderNotes(container);
    }
  );

  container.querySelector("#note-form").addEventListener(
    "submit",
    (event) => {
      event.preventDefault();

      const title = container.querySelector("#note-title").value.trim();
      const content = container.querySelector("#note-content").value.trim();
      const category = container.querySelector("#note-category").value;

      if (!title || !content) return;

      const now = new Date().toISOString();

      notes.unshift({
        id: crypto.randomUUID(),
        title,
        content,
        category,
        pinned: false,
        createdAt: now,
        updatedAt: now
      });

      saveNotes();
      searchQuery = "";
      activeFilter = "all";
      renderNotes(container);
    }
  );

  container.querySelectorAll("[data-action]").forEach((button) => {
    button.addEventListener("click", () => {
      const note = notes.find(
        (item) => item.id === button.dataset.id
      );

      if (!note) return;

      const action = button.dataset.action;

      if (action === "delete") {
        notes = notes.filter((item) => item.id !== note.id);
      }

      if (action === "pin") {
        note.pinned = !note.pinned;
        note.updatedAt = new Date().toISOString();
      }

      if (action === "edit") {
        container.querySelector("#note-title").value = note.title;
        container.querySelector("#note-content").value = note.content;
        container.querySelector("#note-category").value = note.category;

        const form = container.querySelector("#note-form");
        const saveButton = container.querySelector("#note-save-button");

        saveButton.textContent = "Update Note";

        form.onsubmit = (event) => {
          event.preventDefault();

          note.title = container.querySelector("#note-title").value.trim();
          note.content = container.querySelector("#note-content").value.trim();
          note.category = container.querySelector("#note-category").value;
          note.updatedAt = new Date().toISOString();

          if (!note.title || !note.content) return;

          saveNotes();
          renderNotes(container);
        };

        container.querySelector("#note-title").focus();
        return;
      }

      saveNotes();
      renderNotes(container);
    });
  });
}

export function renderNotesModule(container) {
  loadNotes();
  activeFilter = "all";
  searchQuery = "";
  renderNotes(container);
}