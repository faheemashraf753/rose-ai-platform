/* =========================================
   ROSE MUSIC LIBRARY
   Local music storage using IndexedDB
========================================= */

const DB_NAME = "rose_music_library";
const STORE_NAME = "tracks";

let database;
let audioPlayer = new Audio();
let currentTracks = [];
let currentTrackIndex = -1;
let currentObjectURL = null;

function openMusicDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;

      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, {
          keyPath: "id",
          autoIncrement: true
        });
      }
    };

    request.onsuccess = () => {
      database = request.result;
      resolve(database);
    };

    request.onerror = () => reject(request.error);
  });
}

function getTracks() {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readonly");
    const request = transaction.objectStore(STORE_NAME).getAll();

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function saveTrack(track) {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");
    const request = transaction.objectStore(STORE_NAME).add(track);

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function deleteTrack(id) {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");
    const request = transaction.objectStore(STORE_NAME).delete(id);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

function formatDuration(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";

  const minutes = Math.floor(seconds / 60);
  const remaining = Math.floor(seconds % 60);

  return `${minutes}:${String(remaining).padStart(2, "0")}`;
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

function releaseCurrentURL() {
  if (currentObjectURL) {
    URL.revokeObjectURL(currentObjectURL);
    currentObjectURL = null;
  }
}

function createMusicInterface(container) {
  container.innerHTML = `
    <div class="music-library">

      <div class="music-library-top">
        <div>
          <h2>Your Collection</h2>
          <p id="music-track-count">Loading your music...</p>
        </div>

        <label class="music-upload-button">
          <span>＋</span> Add Music
          <input
            type="file"
            id="music-upload-input"
            accept="audio/*"
            multiple
            hidden
          >
        </label>
      </div>

      <div class="music-search-wrapper">
        <span>⌕</span>
        <input
          type="search"
          id="music-search"
          placeholder="Search your songs..."
        >
      </div>

      <div class="music-collection">
        <div class="music-list-heading">
          <span>YOUR SONGS</span>
          <span>TRACKS</span>
        </div>

        <div id="music-track-list">
          <p class="music-empty-message">Loading music library...</p>
        </div>
      </div>

      <div class="music-player" id="music-player">

        <div class="music-player-track">
          <div class="music-cover">♫</div>
          <div class="music-player-info">
            <strong id="music-current-title">No song selected</strong>
            <span id="music-current-artist">Add music to get started</span>
          </div>
        </div>

        <div class="music-player-controls">
          <div class="music-buttons">
            <button type="button" id="music-previous" aria-label="Previous song">|◀</button>
            <button type="button" id="music-play-pause" aria-label="Play or pause">▶</button>
            <button type="button" id="music-next" aria-label="Next song">▶|</button>
          </div>

          <div class="music-progress">
            <span id="music-current-time">0:00</span>
            <input
              type="range"
              id="music-progress"
              min="0"
              max="100"
              value="0"
            >
            <span id="music-duration">0:00</span>
          </div>
        </div>

        <div class="music-volume">
          <span>🔊</span>
          <input
            type="range"
            id="music-volume"
            min="0"
            max="1"
            step="0.01"
            value="0.8"
          >
        </div>

      </div>

      <p class="music-storage-info">
        Your music stays in this browser. No external music API required.
      </p>

    </div>
  `;
}

async function refreshMusicList(container) {
  currentTracks = await getTracks();

  const list = container.querySelector("#music-track-list");
  const count = container.querySelector("#music-track-count");
  const search = container.querySelector("#music-search").value
    .trim()
    .toLowerCase();

  count.textContent = `${currentTracks.length} songs in your library`;

  const filteredTracks = currentTracks
    .map((track, index) => ({ track, index }))
    .filter(({ track }) =>
      track.name.toLowerCase().includes(search)
    );

  if (!filteredTracks.length) {
    list.innerHTML = `
      <div class="music-empty-message">
        <span>♫</span>
        <h3>${currentTracks.length ? "No songs found" : "Your library is empty"}</h3>
        <p>${currentTracks.length
          ? "Try another search."
          : "Upload your favourite audio files to get started."}</p>
      </div>
    `;
    return;
  }

  list.innerHTML = filteredTracks.map(({ track, index }) => `
    <div class="music-track-row ${index === currentTrackIndex ? "is-playing" : ""}"
         data-track-index="${index}">

      <button
        class="music-track-play"
        type="button"
        data-play-track="${index}"
        aria-label="Play ${escapeHTML(track.name)}"
      >
        ${index === currentTrackIndex && !audioPlayer.paused ? "Ⅱ" : "▶"}
      </button>

      <div class="music-track-details">
        <strong>${escapeHTML(track.name)}</strong>
        <span>Local audio file</span>
      </div>

      <span class="music-track-duration">
        ${escapeHTML(formatDuration(track.duration))}
      </span>

      <button
        class="music-delete-track"
        type="button"
        data-delete-track="${track.id}"
        aria-label="Delete ${escapeHTML(track.name)}"
      >×</button>

    </div>
  `).join("");
}

async function playTrack(index, container) {
  if (index < 0 || index >= currentTracks.length) return;

  const track = currentTracks[index];

  audioPlayer.pause();
  releaseCurrentURL();

  currentObjectURL = URL.createObjectURL(track.file);
  audioPlayer.src = currentObjectURL;

  currentTrackIndex = index;

  container.querySelector("#music-current-title").textContent = track.name;
  container.querySelector("#music-current-artist").textContent = "Local audio";

  try {
    await audioPlayer.play();
  } catch (error) {
    console.error("Music playback failed:", error);
    alert("Unable to play this audio file.");
  }

  updateMusicControls(container);
  await refreshMusicList(container);
}

function updateMusicControls(container) {
  const button = container.querySelector("#music-play-pause");

  button.textContent = audioPlayer.paused ? "▶" : "Ⅱ";

  container.querySelector("#music-current-time").textContent =
    formatDuration(audioPlayer.currentTime);

  container.querySelector("#music-duration").textContent =
    formatDuration(audioPlayer.duration);

  container.querySelector("#music-progress").value =
    audioPlayer.duration
      ? (audioPlayer.currentTime / audioPlayer.duration) * 100
      : 0;
}

export async function renderMusicLibrary(container) {
  try {
    await openMusicDatabase();

    createMusicInterface(container);

    const uploadInput = container.querySelector("#music-upload-input");
    const searchInput = container.querySelector("#music-search");

    audioPlayer.volume = 0.8;

    await refreshMusicList(container);

    uploadInput.addEventListener("change", async () => {
      const files = Array.from(uploadInput.files || []);

      for (const file of files) {
        if (!file.type.startsWith("audio/")) continue;

        const track = {
          name: file.name.replace(/\.[^/.]+$/, ""),
          file,
          duration: 0,
          addedAt: Date.now()
        };

        await saveTrack(track);
      }

      uploadInput.value = "";
      await refreshMusicList(container);
    });

    searchInput.addEventListener("input", () => {
      refreshMusicList(container);
    });

    container.querySelector("#music-track-list").addEventListener("click", async (event) => {
      const playButton = event.target.closest("[data-play-track]");
      const deleteButton = event.target.closest("[data-delete-track]");

      if (playButton) {
        const index = Number(playButton.dataset.playTrack);

        if (index === currentTrackIndex && !audioPlayer.paused) {
          audioPlayer.pause();
          updateMusicControls(container);
          await refreshMusicList(container);
        } else {
          await playTrack(index, container);
        }
      }

      if (deleteButton) {
        const id = Number(deleteButton.dataset.deleteTrack);
        const index = currentTracks.findIndex((track) => track.id === id);

        if (index === currentTrackIndex) {
          audioPlayer.pause();
          audioPlayer.removeAttribute("src");
          audioPlayer.load();
          releaseCurrentURL();
          currentTrackIndex = -1;

          container.querySelector("#music-current-title").textContent = "No song selected";
          container.querySelector("#music-current-artist").textContent = "Add music to get started";
        }

        await deleteTrack(id);

        if (index !== -1 && index < currentTrackIndex) {
          currentTrackIndex--;
        }

        await refreshMusicList(container);
        updateMusicControls(container);
      }
    });

    container.querySelector("#music-play-pause").addEventListener("click", async () => {
      if (currentTrackIndex === -1) {
        if (currentTracks.length) {
          await playTrack(0, container);
        }
        return;
      }

      if (audioPlayer.paused) {
        try {
          await audioPlayer.play();
        } catch (error) {
          console.error("Playback failed:", error);
        }
      } else {
        audioPlayer.pause();
      }

      updateMusicControls(container);
      await refreshMusicList(container);
    });

    container.querySelector("#music-next").addEventListener("click", async () => {
      if (currentTracks.length) {
        const next = (currentTrackIndex + 1) % currentTracks.length;
        await playTrack(next, container);
      }
    });

    container.querySelector("#music-previous").addEventListener("click", async () => {
      if (currentTracks.length) {
        const previous = currentTrackIndex <= 0
          ? currentTracks.length - 1
          : currentTrackIndex - 1;

        await playTrack(previous, container);
      }
    });

    container.querySelector("#music-progress").addEventListener("input", (event) => {
      if (audioPlayer.duration) {
        audioPlayer.currentTime =
          (Number(event.target.value) / 100) * audioPlayer.duration;
      }
    });

    container.querySelector("#music-volume").addEventListener("input", (event) => {
      audioPlayer.volume = Number(event.target.value);
    });

    audioPlayer.ontimeupdate = () => updateMusicControls(container);

    audioPlayer.onloadedmetadata = () => {
      if (currentTrackIndex !== -1 && currentTracks[currentTrackIndex]) {
        currentTracks[currentTrackIndex].duration = audioPlayer.duration;
      }

      updateMusicControls(container);
    };

    audioPlayer.onended = async () => {
      if (currentTracks.length) {
        const next = (currentTrackIndex + 1) % currentTracks.length;
        await playTrack(next, container);
      }
    };

  } catch (error) {
    console.error("ROSE Music Library error:", error);

    container.innerHTML = `
      <div class="personal-welcome-card">
        <h2>Music Library unavailable</h2>
        <p>Your browser could not initialize local music storage.</p>
        <p>Please try refreshing ROSE.</p>
      </div>
    `;
  }
}