initChrome("timeline");

function initTimeline() {
  const main = document.getElementById("main");
  if (!main) return;

  let selectedFilter = "all";

  function render() {
    const s = Store.get();
    const sessions = s.sessions;
    const journalEntries = s.journal;

    const items = [];

    sessions.forEach((ses) => {
      const attempts = s.attempts.filter((a) => a.sessionId === ses.id);
      const landed = attempts.filter((a) => a.outcome === "Landed").length;
      items.push({
        type: "session",
        date: ses.date,
        data: ses,
        attemptsCount: attempts.length,
        landedCount: landed
      });
    });

    journalEntries.forEach((je) => {
      items.push({
        type: je.kind === "milestone" ? "milestone" : "journal",
        date: je.date,
        data: je
      });
    });

    items.sort((a, b) => (b.date || "").localeCompare(a.date || ""));

    let filtered = items;
    if (selectedFilter === "sessions") filtered = items.filter((x) => x.type === "session");
    else if (selectedFilter === "milestones") filtered = items.filter((x) => x.type === "milestone");
    else if (selectedFilter === "notes") filtered = items.filter((x) => x.type === "journal");

    main.innerHTML = `
      <div class="page-head">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:1rem;">
          <div>
            <span class="kicker">Skating Memory</span>
            <h1>My Timeline</h1>
            <p class="sub">A chronological record of every session skated, clean landing achieved, blade sharpened, and milestone unlocked.</p>
          </div>
          <button class="btn btn--primary" id="addJournalBtn">+ Add Journal Entry</button>
        </div>
      </div>

      <div class="filter-bar">
        <div class="tag-pills" style="margin:0;">
          <button class="tag-pill ${selectedFilter === "all" ? "active" : ""}" data-filter="all">All Entries (${items.length})</button>
          <button class="tag-pill ${selectedFilter === "sessions" ? "active" : ""}" data-filter="sessions">Sessions</button>
          <button class="tag-pill ${selectedFilter === "milestones" ? "active" : ""}" data-filter="milestones">Milestones</button>
          <button class="tag-pill ${selectedFilter === "notes" ? "active" : ""}" data-filter="notes">Reflections and Notes</button>
        </div>
      </div>

      ${filtered.length ? `
        <div class="timeline-list">
          ${filtered.map((item) => renderTimelineEntry(item)).join("")}
        </div>
      ` : `
        <div class="empty card" style="padding:3.5rem 1rem;">
          <span class="empty-ico">[ Timeline ]</span>
          <h3>No timeline entries found</h3>
          <p>Complete a live session or write a manual journal entry to start filling your skating journal.</p>
          <button class="btn btn--primary btn--sm" id="emptyAddJournalBtn">+ Write Journal Entry</button>
        </div>
      `}
    `;

    main.querySelectorAll("[data-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedFilter = btn.dataset.filter;
        render();
      });
    });

    document.getElementById("addJournalBtn")?.addEventListener("click", () => openJournalModal(null, render));
    document.getElementById("emptyAddJournalBtn")?.addEventListener("click", () => openJournalModal(null, render));

    main.querySelectorAll("[data-delete-session]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.dataset.deleteSession;
        const ok = await confirmDialog({
          title: "Delete session record?",
          body: "This session and its logged attempts will be permanently removed.",
          confirmLabel: "Delete Session",
          danger: true
        });
        if (ok) {
          Store.deleteSession(id);
          toast("Session deleted");
          render();
        }
      });
    });

    main.querySelectorAll("[data-copy-entry]").forEach((btn) => {
      btn.addEventListener("click", () => {
        copyText(btn.dataset.copyEntry, btn);
      });
    });

    main.querySelectorAll("[data-edit-journal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.editJournal;
        const entry = Store.getJournalEntry(id);
        if (entry) openJournalModal(entry, render);
      });
    });

    main.querySelectorAll("[data-delete-journal]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.dataset.deleteJournal;
        const ok = await confirmDialog({
          title: "Delete journal entry?",
          body: "This journal entry will be removed from your timeline.",
          confirmLabel: "Delete Entry",
          danger: true
        });
        if (ok) {
          Store.deleteJournalEntry(id);
          toast("Entry deleted");
          render();
        }
      });
    });
  }

  render();
}

function renderTimelineEntry(item) {
  if (item.type === "session") {
    const s = item.data;
    const rate = item.attemptsCount ? Math.round((item.landedCount / item.attemptsCount) * 100) : null;
    const copySummary = `${s.discipline || "Open Skate"} (${fmtDate(s.date)}, ${fmtDuration(s.durationMin)}) - ${item.landedCount}/${item.attemptsCount} landed. ${s.notes || ""}`;

    return `
      <div class="timeline-entry-wrap">
        <div class="timeline-marker" title="Skating Session">S</div>
        <div class="card card--paper">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:.5rem;">
            <div>
              <span class="chip chip--accent" style="margin-bottom:.3rem;">${esc(s.discipline || "Open Skate")}</span>
              <h3 style="margin:0; font-size:1.25rem;">Skated for ${fmtDuration(s.durationMin)}</h3>
            </div>
            <div style="display:flex; align-items:center; gap:.5rem; flex-wrap:wrap;">
              <span class="faint">Date: ${fmtDate(s.date)}</span>
              <button class="copy-btn" type="button" data-copy-entry="${esc(copySummary)}">Copy</button>
              <button class="btn btn--ghost btn--sm" data-delete-session="${esc(s.id)}" style="color:var(--rose);" title="Delete session">Remove</button>
            </div>
          </div>

          ${item.attemptsCount ? `
            <div style="display:flex; gap:.8rem; flex-wrap:wrap; margin:.8rem 0; font-size:.88rem; background:var(--surface-2); padding:.55rem .8rem; border-radius:var(--radius-sm); border:1px solid var(--border);">
              <span><strong>${item.attemptsCount}</strong> Total Reps</span>
              <span>·</span>
              <span style="color:#16a34a;"><strong>${item.landedCount}</strong> Landed</span>
              <span>·</span>
              <span><strong>${rate}%</strong> Success Rate</span>
            </div>
          ` : ""}

          ${s.notes ? `<p style="font-size:.92rem; color:var(--text); line-height:1.5; margin-top:.6rem;">${esc(s.notes)}</p>` : ""}
        </div>
      </div>
    `;
  }

  const je = item.data;
  const isMilestone = item.type === "milestone" || je.kind === "milestone";
  const copyJournal = `${je.title} (${fmtDate(je.date)})\n${je.body || ""}`;

  return `
    <div class="timeline-entry-wrap">
      <div class="timeline-marker" style="border-color:${isMilestone ? "var(--star)" : "var(--accent)"}; color:${isMilestone ? "var(--star)" : "var(--accent-ink)"};">
        ${isMilestone ? "M" : "J"}
      </div>
      <div class="card ${isMilestone ? "card--paper" : ""}">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:.5rem;">
          <div>
            <span class="chip ${isMilestone ? "chip--star" : ""}" style="margin-bottom:.3rem;">
              ${isMilestone ? "Milestone" : esc(je.kind || "Journal")}
            </span>
            <h3 style="margin:0; font-size:1.25rem;">${esc(je.title)}</h3>
          </div>
          <div style="display:flex; align-items:center; gap:.5rem; flex-wrap:wrap;">
            <span class="faint">Date: ${fmtDate(je.date)}</span>
            <button class="copy-btn" type="button" data-copy-entry="${esc(copyJournal)}">Copy</button>
            <button class="btn btn--ghost btn--sm" data-edit-journal="${esc(je.id)}">Edit</button>
            <button class="btn btn--ghost btn--sm" data-delete-journal="${esc(je.id)}" style="color:var(--rose);">Remove</button>
          </div>
        </div>

        ${je.body ? `<p style="font-size:.94rem; color:var(--text); line-height:1.55; margin-top:.7rem;">${esc(je.body)}</p>` : ""}

        ${je.photo ? `
          <div style="margin-top:.8rem;">
            <img class="timeline-card-photo" src="${esc(je.photo.startsWith('assets/') ? '../' + je.photo : je.photo)}" alt="${esc(je.title)}" loading="lazy" />
          </div>
        ` : ""}
      </div>
    </div>
  `;
}

function openJournalModal(existing, onSaved) {
  const isEdit = Boolean(existing);
  const data = existing || {
    title: "",
    date: new Date().toISOString().slice(0, 10),
    kind: "milestone",
    tag: "Milestone",
    body: "",
    photo: ""
  };

  const html = `
    <form id="journalForm">
      <div class="form-group">
        <label for="jTitle">Entry Title *</label>
        <input type="text" id="jTitle" required placeholder="e.g. First Clean Scratch Spin on Ice" value="${esc(data.title)}" />
      </div>

      <div class="form-row">
        <div class="form-group">
          <label for="jDate">Date</label>
          <input type="date" id="jDate" value="${esc(data.date || "")}" />
        </div>

        <div class="form-group">
          <label for="jKind">Entry Type</label>
          <select id="jKind">
            <option value="milestone" ${data.kind === "milestone" ? "selected" : ""}>Milestone</option>
            <option value="reflection" ${data.kind === "reflection" ? "selected" : ""}>Reflection & Thought</option>
            <option value="gear" ${data.kind === "gear" ? "selected" : ""}>Skate Gear / Equipment</option>
            <option value="competition" ${data.kind === "competition" ? "selected" : ""}>Competition / Performance</option>
          </select>
        </div>
      </div>

      <div class="form-group">
        <label for="jBody">Journal Reflections</label>
        <textarea id="jBody" placeholder="Describe the breakthrough, the feeling, the coach cue, or what happened...">${esc(data.body || "")}</textarea>
      </div>

      <div class="form-group">
        <label for="jPhotoUpload">Attach Photo (Optional)</label>
        <input type="file" id="jPhotoUpload" accept="image/*" />
        <span class="form-hint">Upload a skating photo or rink snapshot. Stored in your local browser journal.</span>
        <input type="hidden" id="jPhotoData" value="${esc(data.photo || "")}" />
        ${data.photo ? `
          <div style="margin-top:.5rem;">
            <img id="jPhotoPreview" src="${esc(data.photo)}" alt="Preview" style="max-height:120px; border-radius:4px; border:1px solid var(--border);" />
          </div>
        ` : `<img id="jPhotoPreview" alt="Preview" style="max-height:120px; border-radius:4px; display:none; margin-top:.5rem;" />`}
      </div>
    </form>
  `;

  showModal({
    title: isEdit ? "Edit Journal Entry" : "Add Skating Milestone and Journal Entry",
    size: "lg",
    html,
    confirmText: isEdit ? "Update Entry" : "Save to Timeline",
    onMount: (wrap) => {
      const fileInput = wrap.querySelector("#jPhotoUpload");
      const hiddenInput = wrap.querySelector("#jPhotoData");
      const preview = wrap.querySelector("#jPhotoPreview");

      fileInput.addEventListener("change", async (e) => {
        const file = e.target.files?.[0];
        if (file) {
          try {
            const dataUrl = await fileToResizedDataUrl(file);
            hiddenInput.value = dataUrl;
            preview.src = dataUrl;
            preview.style.display = "block";
          } catch (err) {
            toast("Could not read image file.");
          }
        }
      });
    },
    onConfirm: (modalWrap, close) => {
      const form = modalWrap.querySelector("#journalForm");
      const titleEl = modalWrap.querySelector("#jTitle");
      const confirmBtn = modalWrap.querySelector("[data-confirm]");

      clearFormFeedback(form);

      const title = titleEl.value.trim();
      if (title.length < 3) {
        setFieldFeedback(titleEl, "Please enter a title (at least 3 characters).", "error");
        showFormBanner(form, "Please fix the highlighted field before saving.", "error");
        return false;
      }
      setFieldFeedback(titleEl, "Title looks good.", "success");

      const payload = {
        title,
        date: modalWrap.querySelector("#jDate").value || new Date().toISOString().slice(0, 10),
        kind: modalWrap.querySelector("#jKind").value,
        body: modalWrap.querySelector("#jBody").value.trim(),
        photo: modalWrap.querySelector("#jPhotoData").value || ""
      };

      setButtonLoading(confirmBtn, true, "Saving...");
      setTimeout(() => {
        if (isEdit) {
          Store.updateJournalEntry(existing.id, payload);
          toast("Journal entry updated.");
        } else {
          Store.addJournalEntry(payload);
          toast("Milestone added to your timeline.");
        }
        setButtonLoading(confirmBtn, false);
        showFormBanner(form, isEdit ? "Entry updated." : "Entry saved to timeline.", "success");
        onSaved();
        setTimeout(() => close(), 400);
      }, 200);

      return false;
    }
  });
}

initTimeline();
