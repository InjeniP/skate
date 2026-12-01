initChrome("skills");

const SKILL_CATEGORIES = [
  "All",
  "Jumps",
  "Spins",
  "Edge work",
  "Footwork",
  "Transitions",
  "Balance & posture",
  "Artistic skating",
  "Other"
];

function initSkills() {
  const main = document.getElementById("main");
  if (!main) return;

  let selectedCategory = "All";
  let selectedStatus = "All";
  let searchQuery = "";

  function render() {
    const s = Store.get();
    let skillsList = s.skills.slice();
    const allAttempts = s.attempts;

    if (selectedCategory !== "All") {
      skillsList = skillsList.filter((k) => (k.category || "Other").toLowerCase() === selectedCategory.toLowerCase());
    }
    if (selectedStatus !== "All") {
      skillsList = skillsList.filter((k) => (k.status || "").toLowerCase() === selectedStatus.toLowerCase());
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      skillsList = skillsList.filter((k) =>
        (k.name || "").toLowerCase().includes(q) ||
        (k.notes || "").toLowerCase().includes(q)
      );
    }

    main.innerHTML = `
      <div class="page-head">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:1rem;">
          <div>
            <span class="kicker">Skill Catalog</span>
            <h1>My Skills</h1>
            <p class="sub">Track individual tricks, jumps, spins and footwork. Consistency and landing rates calculate automatically from session attempts.</p>
          </div>
          <button class="btn btn--primary" id="addSkillBtn">+ Add New Skill</button>
        </div>
      </div>

      <div class="filter-bar">
        <div class="search-box">
          <input type="text" id="skillSearch" placeholder="Search skills or cues..." value="${esc(searchQuery)}" />
        </div>
        <div class="filter-group">
          <select id="skillCatFilter" aria-label="Filter category">
            ${SKILL_CATEGORIES.map((c) => `<option value="${esc(c)}" ${selectedCategory === c ? "selected" : ""}>Category: ${esc(c)}</option>`).join("")}
          </select>
          <select id="skillStatusFilter" aria-label="Filter status">
            <option value="All" ${selectedStatus === "All" ? "selected" : ""}>Status: All</option>
            <option value="learning" ${selectedStatus === "learning" ? "selected" : ""}>Want to Learn</option>
            <option value="practising" ${selectedStatus === "practising" ? "selected" : ""}>Practising</option>
            <option value="learned" ${selectedStatus === "learned" ? "selected" : ""}>Learned</option>
            <option value="mastered" ${selectedStatus === "mastered" ? "selected" : ""}>Mastered</option>
          </select>
        </div>
      </div>

      ${skillsList.length ? `
        <div class="skills-catalog-grid">
          ${skillsList.map((skill) => {
            const attempts = allAttempts.filter((a) => a.skillId === skill.id || a.skillName === skill.name);
            const total = attempts.length;
            const landed = attempts.filter((a) => a.outcome === "Landed").length;
            const pct = total ? Math.round((landed / total) * 100) : 0;

            let statusTagClass = "chip";
            if (skill.status === "mastered" || skill.status === "Mastered") statusTagClass += " chip--star";
            else if (skill.status === "practising" || skill.status === "learning") statusTagClass += " chip--accent";

            return `
              <div class="card skill-card">
                <div class="skill-card-top">
                  <div>
                    <span class="chip" style="font-size:.7rem; margin-bottom:.3rem;">${esc(skill.category || "General")}</span>
                    <h3 class="skill-card-title">${esc(skill.name)}</h3>
                  </div>
                  <span class="${statusTagClass}">${esc(skill.status)}</span>
                </div>

                <p class="faint" style="margin:.3rem 0 .6rem;">${esc(skill.discipline || "General Discipline")} · ${esc(skill.difficulty || "Beginner")}</p>
                <p style="font-size:.88rem; color:var(--text-soft); flex:1;">${esc(skill.notes || "No notes yet.")}</p>

                <div class="skill-stat-bar">
                  <div class="skill-stat-item">
                    <span class="skill-stat-val">${total}</span>
                    <span class="skill-stat-lbl">Attempts</span>
                  </div>
                  <div class="skill-stat-item">
                    <span class="skill-stat-val" style="color:${pct >= 70 ? "#16a34a" : "var(--accent)"}">${pct}%</span>
                    <span class="skill-stat-lbl">${landed} Landed</span>
                  </div>
                </div>

                <div style="display:flex; justify-content:space-between; align-items:center; margin-top:.6rem; padding-top:.6rem; border-top:1px dashed var(--border);">
                  <a class="btn btn--ghost btn--sm" href="session.html?skill=${encodeURIComponent(skill.id)}">Practice Live</a>
                  <div style="display:flex; gap:.3rem;">
                    <button class="btn btn--ghost btn--sm" data-edit-skill="${esc(skill.id)}">Edit</button>
                    <button class="btn btn--ghost btn--sm" data-delete-skill="${esc(skill.id)}" style="color:var(--rose);">Remove</button>
                  </div>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      ` : `
        <div class="empty card" style="padding:3.5rem 1rem;">
          <span class="empty-ico">[ Skills ]</span>
          <h3>No skills found</h3>
          <p>Add your first skating skill or trick to begin tracking reps and landing percentages.</p>
          <button class="btn btn--primary btn--sm" id="emptyAddSkillBtn">+ Add a Skill</button>
        </div>
      `}
    `;

    document.getElementById("addSkillBtn")?.addEventListener("click", () => openSkillModal(null, render));
    document.getElementById("emptyAddSkillBtn")?.addEventListener("click", () => openSkillModal(null, render));

    document.getElementById("skillSearch")?.addEventListener("input", (e) => {
      searchQuery = e.target.value;
      const caret = e.target.selectionStart;
      render();
      const inp = document.getElementById("skillSearch");
      if (inp) {
        inp.focus();
        inp.setSelectionRange(caret, caret);
      }
    });

    document.getElementById("skillCatFilter")?.addEventListener("change", (e) => {
      selectedCategory = e.target.value;
      render();
    });

    document.getElementById("skillStatusFilter")?.addEventListener("change", (e) => {
      selectedStatus = e.target.value;
      render();
    });

    main.querySelectorAll("[data-edit-skill]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.editSkill;
        const sk = Store.getSkill(id);
        if (sk) openSkillModal(sk, render);
      });
    });

    main.querySelectorAll("[data-delete-skill]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.dataset.deleteSkill;
        const ok = await confirmDialog({
          title: "Delete skill?",
          body: "This skill will be removed from your catalog. Past session attempt records remain intact.",
          confirmLabel: "Delete Skill",
          danger: true
        });
        if (ok) {
          Store.deleteSkill(id);
          toast("Skill removed");
          render();
        }
      });
    });
  }

  render();
}

function openSkillModal(existing, onSaved) {
  const isEdit = Boolean(existing);
  const data = existing || {
    name: "",
    discipline: "Figure Skating",
    category: "Spins",
    difficulty: "Intermediate",
    status: "practising",
    notes: ""
  };

  const html = `
    <form id="skillForm">
      <div class="form-group">
        <label for="skName">Skill Name *</label>
        <input type="text" id="skName" required placeholder="e.g. Back Outside 3-Turn" value="${esc(data.name)}" />
      </div>

      <div class="form-row">
        <div class="form-group">
          <label for="skCategory">Category</label>
          <select id="skCategory">
            ${SKILL_CATEGORIES.filter((c) => c !== "All").map((c) => `
              <option value="${esc(c)}" ${data.category === c ? "selected" : ""}>${esc(c)}</option>
            `).join("")}
          </select>
        </div>

        <div class="form-group">
          <label for="skDiscipline">Discipline</label>
          <select id="skDiscipline">${disciplineOptions(data.discipline)}</select>
        </div>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label for="skDifficulty">Difficulty Level</label>
          <select id="skDifficulty">
            <option value="Beginner" ${data.difficulty === "Beginner" ? "selected" : ""}>Beginner</option>
            <option value="Intermediate" ${data.difficulty === "Intermediate" ? "selected" : ""}>Intermediate</option>
            <option value="Advanced" ${data.difficulty === "Advanced" ? "selected" : ""}>Advanced</option>
            <option value="Elite" ${data.difficulty === "Elite" ? "selected" : ""}>Elite</option>
          </select>
        </div>

        <div class="form-group">
          <label for="skStatus">Learning Status</label>
          <select id="skStatus">
            <option value="learning" ${data.status === "learning" ? "selected" : ""}>Want to Learn</option>
            <option value="practising" ${data.status === "practising" ? "selected" : ""}>Currently Practising</option>
            <option value="learned" ${data.status === "learned" ? "selected" : ""}>Learned</option>
            <option value="mastered" ${data.status === "mastered" ? "selected" : ""}>Mastered</option>
          </select>
        </div>
      </div>

      <div class="form-group">
        <label for="skNotes">Technique Notes and Cues</label>
        <textarea id="skNotes" placeholder="Edge entry, knee bend cues, check positions, coach reminders...">${esc(data.notes || "")}</textarea>
      </div>
    </form>
  `;

  showModal({
    title: isEdit ? "Edit Skill" : "Add Skating Skill",
    size: "lg",
    html,
    confirmText: isEdit ? "Update Skill" : "Save Skill",
    onConfirm: (modalWrap, close) => {
      const form = modalWrap.querySelector("#skillForm");
      const nameEl = modalWrap.querySelector("#skName");
      const confirmBtn = modalWrap.querySelector("[data-confirm]");

      clearFormFeedback(form);

      const name = nameEl.value.trim();
      if (name.length < 2) {
        setFieldFeedback(nameEl, "Skill name must be at least 2 characters.", "error");
        showFormBanner(form, "Please enter a valid skill name before saving.", "error");
        return false;
      }
      setFieldFeedback(nameEl, "Valid skill name.", "success");

      const payload = {
        name,
        category: modalWrap.querySelector("#skCategory").value,
        discipline: modalWrap.querySelector("#skDiscipline").value,
        difficulty: modalWrap.querySelector("#skDifficulty").value,
        status: modalWrap.querySelector("#skStatus").value,
        notes: modalWrap.querySelector("#skNotes").value.trim(),
      };

      setButtonLoading(confirmBtn, true, "Saving...");
      setTimeout(() => {
        if (isEdit) {
          Store.updateSkill(existing.id, payload);
          toast("Skill updated.");
        } else {
          Store.addSkill(payload);
          toast("Skill added to your catalog.");
        }
        setButtonLoading(confirmBtn, false);
        showFormBanner(form, isEdit ? "Skill updated." : "Skill saved to catalog.", "success");
        onSaved();
        setTimeout(() => close(), 400);
      }, 200);

      return false;
    }
  });
}

initSkills();
