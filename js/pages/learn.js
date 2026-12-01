initChrome("learn");

const TUTORIAL_CATEGORIES = [
  "All",
  "Beginner skills",
  "Balance and posture",
  "Spins",
  "Jumps",
  "Footwork",
  "Transitions",
  "Edge work",
  "Combinations",
  "Artistic skating",
  "Other"
];

const TUTORIAL_STATUSES = [
  "Want to Learn",
  "Currently Practising",
  "Learned",
  "Mastered"
];

function initLearn() {
  const main = document.getElementById("main");
  if (!main) return;

  let selectedCategory = "All";
  let selectedStatus = "All";
  let searchQuery = "";

  function render() {
    const s = Store.get();
    let list = s.tutorials.slice();

    if (selectedCategory !== "All") {
      list = list.filter((t) => (t.category || "Other").toLowerCase() === selectedCategory.toLowerCase());
    }
    if (selectedStatus !== "All") {
      list = list.filter((t) => (t.status || "").toLowerCase() === selectedStatus.toLowerCase());
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((t) =>
        (t.title || "").toLowerCase().includes(q) ||
        (t.notes || "").toLowerCase().includes(q) ||
        (t.tags || []).some((tag) => tag.toLowerCase().includes(q))
      );
    }

    main.innerHTML = `
      <div class="page-head">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:1rem;">
          <div>
            <span class="kicker">Learning Library</span>
            <h1>Saved Tutorials</h1>
            <p class="sub">Curate skating technique from YouTube, TikTok, Instagram Reels and beyond. Never lose an inspiring drill.</p>
          </div>
          <button class="btn btn--primary" id="addTutorialBtn">+ Add New Tutorial</button>
        </div>
      </div>

      <div class="filter-bar">
        <div class="search-box">
          <input type="text" id="tutorialSearch" placeholder="Search tutorials or tags..." value="${esc(searchQuery)}" />
        </div>
        <div class="filter-group">
          <select id="categoryFilter" aria-label="Filter by category">
            ${TUTORIAL_CATEGORIES.map((c) => `<option value="${esc(c)}" ${selectedCategory === c ? "selected" : ""}>Category: ${esc(c)}</option>`).join("")}
          </select>
          <select id="statusFilter" aria-label="Filter by learning status">
            <option value="All" ${selectedStatus === "All" ? "selected" : ""}>Status: All</option>
            ${TUTORIAL_STATUSES.map((st) => `<option value="${esc(st)}" ${selectedStatus === st ? "selected" : ""}>${esc(st)}</option>`).join("")}
          </select>
        </div>
      </div>

      <div class="tag-pills" style="margin-bottom:1.4rem;">
        ${TUTORIAL_CATEGORIES.slice(0, 8).map((c) => `
          <button class="tag-pill ${selectedCategory === c ? "active" : ""}" data-quick-cat="${esc(c)}">${esc(c)}</button>
        `).join("")}
      </div>

      ${list.length ? `
        <div class="video-grid">
          ${list.map((t) => renderTutorialCard(t)).join("")}
        </div>
      ` : `
        <div class="empty card" style="padding:3.5rem 1rem;">
          <span class="empty-ico">[ Empty ]</span>
          <h3>No tutorials match your filters</h3>
          <p>Save a video link from YouTube, TikTok or Instagram, or reset your filters above.</p>
          <button class="btn btn--primary btn--sm" id="emptyAddBtn">+ Add Tutorial Link</button>
        </div>
      `}
    `;

    document.getElementById("addTutorialBtn")?.addEventListener("click", () => openTutorialModal(null, render));
    document.getElementById("emptyAddBtn")?.addEventListener("click", () => openTutorialModal(null, render));

    document.getElementById("tutorialSearch")?.addEventListener("input", (e) => {
      searchQuery = e.target.value;
      const caret = e.target.selectionStart;
      render();
      const inp = document.getElementById("tutorialSearch");
      if (inp) {
        inp.focus();
        inp.setSelectionRange(caret, caret);
      }
    });

    document.getElementById("categoryFilter")?.addEventListener("change", (e) => {
      selectedCategory = e.target.value;
      render();
    });

    document.getElementById("statusFilter")?.addEventListener("change", (e) => {
      selectedStatus = e.target.value;
      render();
    });

    main.querySelectorAll("[data-quick-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedCategory = btn.dataset.quickCat;
        render();
      });
    });

    main.querySelectorAll("[data-update-status]").forEach((select) => {
      select.addEventListener("change", (e) => {
        const id = select.dataset.updateStatus;
        Store.updateTutorial(id, { status: e.target.value });
        toast(`Updated status to "${e.target.value}"`);
        render();
      });
    });

    main.querySelectorAll("[data-copy-tutorial]").forEach((btn) => {
      btn.addEventListener("click", () => {
        copyText(btn.dataset.copyTutorial, btn);
      });
    });

    main.querySelectorAll("[data-edit-tutorial]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.editTutorial;
        const tut = Store.getTutorial(id);
        if (tut) openTutorialModal(tut, render);
      });
    });

    main.querySelectorAll("[data-delete-tutorial]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.dataset.deleteTutorial;
        const ok = await confirmDialog({
          title: "Delete saved tutorial?",
          body: "This tutorial link will be removed from your learning library.",
          confirmLabel: "Delete Tutorial",
          danger: true
        });
        if (ok) {
          Store.deleteTutorial(id);
          toast("Tutorial removed");
          render();
        }
      });
    });
  }

  render();
}

function renderTutorialCard(t) {
  const platform = t.platform || detectPlatform(t.url);
  const ytEmbed = platform === "youtube" ? getYouTubeEmbedUrl(t.url) : null;

  return `
    <div class="card video-card">
      <div class="video-media">
        ${ytEmbed ? `
          <iframe src="${esc(ytEmbed)}" title="${esc(t.title)}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
        ` : `
          <div class="video-media-fallback">
            <span style="font-size:.85rem; font-weight:600; text-transform:uppercase;">${esc(platform)} Tutorial</span>
            <a class="btn btn--sm btn--primary" href="${esc(t.url)}" target="_blank" rel="noopener noreferrer">
              Watch on ${esc(platform)}
            </a>
          </div>
        `}
      </div>

      <div class="video-content">
        <div class="video-header">
          <h3 class="video-title">${esc(t.title)}</h3>
          <span class="platform-chip platform-chip--${esc(platform)}">${esc(platform)}</span>
        </div>

        <div style="display:flex; gap:.4rem; flex-wrap:wrap; margin-bottom:.5rem;">
          <span class="chip chip--accent">${esc(t.category || "General")}</span>
          <span class="chip">${esc(t.difficulty || "All Levels")}</span>
        </div>

        ${t.notes ? `<p class="video-notes">${esc(t.notes)}</p>` : `<p class="video-notes muted">No personal notes attached.</p>`}

        ${t.tags && t.tags.length ? `
          <div style="display:flex; flex-wrap:wrap; gap:.3rem; margin-bottom:.7rem;">
            ${t.tags.map((tag) => `<span class="faint" style="background:var(--surface-2); padding:.1rem .4rem; border-radius:3px;">#${esc(tag)}</span>`).join("")}
          </div>
        ` : ""}

        <div class="video-meta-bar">
          <label style="display:flex; align-items:center; gap:.4rem; font-size:.78rem; text-transform:uppercase; font-weight:600; color:var(--text-faint);">
            Status:
            <select class="video-status-select" data-update-status="${esc(t.id)}">
              ${TUTORIAL_STATUSES.map((st) => `<option value="${esc(st)}" ${t.status === st ? "selected" : ""}>${esc(st)}</option>`).join("")}
            </select>
          </label>
          <div style="display:flex; gap:.4rem; align-items:center;">
            <button class="copy-btn" type="button" data-copy-tutorial="${esc(t.url)}" title="Copy video link">Copy Link</button>
            <button class="btn btn--ghost btn--sm" data-edit-tutorial="${esc(t.id)}" title="Edit tutorial">Edit</button>
            <button class="btn btn--ghost btn--sm" data-delete-tutorial="${esc(t.id)}" style="color:var(--rose);" title="Delete">Remove</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function openTutorialModal(existing, onSaved) {
  const isEdit = Boolean(existing);
  const data = existing || {
    title: "",
    url: "",
    category: "Spins",
    difficulty: "Intermediate",
    status: "Want to Learn",
    discipline: "Figure Skating",
    notes: "",
    tags: []
  };

  const html = `
    <form id="tutorialForm">
      <div class="form-group">
        <label for="tutUrl">Video URL * <span class="muted" style="text-transform:none; font-weight:normal;">(YouTube, TikTok, Reels, etc.)</span></label>
        <input type="url" id="tutUrl" required placeholder="https://www.youtube.com/watch?v=..." value="${esc(data.url)}" />
        <span class="form-hint">YouTube videos embed directly. TikTok and Reels include direct links.</span>
      </div>

      <div class="form-group">
        <label for="tutTitle">Tutorial Title *</label>
        <input type="text" id="tutTitle" required placeholder="e.g. Master the Sit Spin Hook" value="${esc(data.title)}" />
      </div>

      <div class="form-row">
        <div class="form-group">
          <label for="tutCategory">Skill Category</label>
          <select id="tutCategory">
            ${TUTORIAL_CATEGORIES.filter((c) => c !== "All").map((c) => `
              <option value="${esc(c)}" ${data.category === c ? "selected" : ""}>${esc(c)}</option>
            `).join("")}
          </select>
        </div>

        <div class="form-group">
          <label for="tutDifficulty">Difficulty Level</label>
          <select id="tutDifficulty">
            <option value="Beginner" ${data.difficulty === "Beginner" ? "selected" : ""}>Beginner</option>
            <option value="Intermediate" ${data.difficulty === "Intermediate" ? "selected" : ""}>Intermediate</option>
            <option value="Advanced" ${data.difficulty === "Advanced" ? "selected" : ""}>Advanced</option>
            <option value="Elite" ${data.difficulty === "Elite" ? "selected" : ""}>Elite</option>
          </select>
        </div>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label for="tutStatus">Learning Status</label>
          <select id="tutStatus">
            ${TUTORIAL_STATUSES.map((st) => `
              <option value="${esc(st)}" ${data.status === st ? "selected" : ""}>${esc(st)}</option>
            `).join("")}
          </select>
        </div>

        <div class="form-group">
          <label for="tutDiscipline">Discipline</label>
          <select id="tutDiscipline">${disciplineOptions(data.discipline)}</select>
        </div>
      </div>

      <div class="form-group">
        <label for="tutTags">Tags <span class="muted" style="text-transform:none; font-weight:normal;">(comma-separated)</span></label>
        <input type="text" id="tutTags" placeholder="spins, technique, ice, drills" value="${esc((data.tags || []).join(", "))}" />
      </div>

      <div class="form-group">
        <label for="tutNotes">Key Tips & Notes</label>
        <textarea id="tutNotes" placeholder="What key coaching cue worked? Where should your arms or weight be?">${esc(data.notes || "")}</textarea>
      </div>
    </form>
  `;

  showModal({
    title: isEdit ? "Edit Tutorial" : "Save Skating Tutorial",
    size: "lg",
    html,
    confirmText: isEdit ? "Update Tutorial" : "Save to Library",
    onConfirm: (modalWrap, close) => {
      const form = modalWrap.querySelector("#tutorialForm");
      const urlEl = modalWrap.querySelector("#tutUrl");
      const titleEl = modalWrap.querySelector("#tutTitle");
      const confirmBtn = modalWrap.querySelector("[data-confirm]");

      clearFormFeedback(form);

      const url = urlEl.value.trim();
      const title = titleEl.value.trim();
      let valid = true;

      try {
        const parsed = new URL(url);
        if (!/^https?:$/.test(parsed.protocol)) throw new Error();
        setFieldFeedback(urlEl, "Valid video URL detected.", "success");
      } catch {
        setFieldFeedback(urlEl, "Enter a valid URL starting with https:// or http://.", "error");
        valid = false;
      }

      if (title.length < 3) {
        setFieldFeedback(titleEl, "Title must be at least 3 characters.", "error");
        valid = false;
      } else {
        setFieldFeedback(titleEl, "Title looks good.", "success");
      }

      if (!valid) {
        showFormBanner(form, "Please fix the highlighted fields before saving.", "error");
        return false;
      }

      const tags = modalWrap.querySelector("#tutTags").value
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const payload = {
        title,
        url,
        platform: detectPlatform(url),
        category: modalWrap.querySelector("#tutCategory").value,
        difficulty: modalWrap.querySelector("#tutDifficulty").value,
        status: modalWrap.querySelector("#tutStatus").value,
        discipline: modalWrap.querySelector("#tutDiscipline").value,
        notes: modalWrap.querySelector("#tutNotes").value.trim(),
        tags,
      };

      setButtonLoading(confirmBtn, true, "Saving...");
      setTimeout(() => {
        if (isEdit) {
          Store.updateTutorial(existing.id, payload);
          toast("Tutorial updated.");
        } else {
          Store.addTutorial(payload);
          toast("Tutorial added to library.");
        }
        setButtonLoading(confirmBtn, false);
        showFormBanner(form, isEdit ? "Tutorial updated in library." : "Tutorial saved to your library.", "success");
        onSaved();
        setTimeout(() => close(), 450);
      }, 220);

      return false;
    }
  });
}

initLearn();
