initChrome("plan");

function initPlan() {
  const main = document.getElementById("main");
  if (!main) return;

  function render() {
    const s = Store.get();
    const plans = s.plans;
    const skills = s.skills;

    main.innerHTML = `
      <div class="page-head">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:1rem;">
          <div>
            <span class="kicker">Session Preparation</span>
            <h1>Practice Planner</h1>
            <p class="sub">Design your practice intentions ahead of time. Add specific skills, rep targets, and launch straight into live tracking at the rink.</p>
          </div>
          <button class="btn btn--primary" id="createPlanBtn">+ Create New Plan</button>
        </div>
      </div>

      ${plans.length ? `
        <div class="plan-grid">
          ${plans.map((pl) => {
            const planSkills = (pl.skillIds || []).map((id) => skills.find((k) => k.id === id)).filter(Boolean);

            return `
              <div class="card plan-card ${pl.done ? "plan-card--done" : ""}">
                <div>
                  <div class="plan-card-header">
                    <div>
                      <span class="chip chip--accent" style="margin-bottom:.3rem;">${esc(pl.discipline || "General")}</span>
                      <h3 style="margin:0; font-size:1.25rem;">${esc(pl.name)}</h3>
                    </div>
                    <span class="chip ${pl.done ? "chip--star" : ""}">${pl.done ? "Completed" : "Scheduled"}</span>
                  </div>

                  <p class="faint" style="margin-bottom:.8rem;">
                    Date: ${fmtDate(pl.date)}${pl.durationMin ? ` · Target: ${pl.durationMin} mins` : ""}
                  </p>

                  ${pl.notes ? `<p style="font-size:.88rem; color:var(--text-soft); margin-bottom:.8rem;">${esc(pl.notes)}</p>` : ""}

                  <h4 style="font-size:.85rem; text-transform:uppercase; letter-spacing:.05em; color:var(--text-faint); margin-bottom:.4rem;">
                    Planned Skills (${planSkills.length})
                  </h4>

                  <div class="plan-skills-list">
                    ${planSkills.length ? planSkills.map((sk) => {
                      const targetRep = (pl.targetReps || {})[sk.id] || "10";
                      return `
                        <div class="plan-skill-row">
                          <span style="font-weight:550;">${esc(sk.name)}</span>
                          <span class="reps-tag">${targetRep} reps</span>
                        </div>
                      `;
                    }).join("") : `<p class="faint muted">No specific skills linked to this plan.</p>`}
                  </div>
                </div>

                <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:.5rem; margin-top:1rem; padding-top:.8rem; border-top:1px dashed var(--border);">
                  <a class="btn btn--primary btn--sm" href="session.html?plan=${encodeURIComponent(pl.id)}">
                    Start Live Session
                  </a>
                  <div style="display:flex; gap:.3rem; flex-wrap:wrap; align-items:center;">
                    <button class="copy-btn" type="button" data-copy-plan="${esc(pl.id)}">Copy Plan</button>
                    <button class="btn btn--ghost btn--sm" data-toggle-done="${esc(pl.id)}">
                      ${pl.done ? "Mark Active" : "Mark Done"}
                    </button>
                    <button class="btn btn--ghost btn--sm" data-edit-plan="${esc(pl.id)}">Edit</button>
                    <button class="btn btn--ghost btn--sm" data-delete-plan="${esc(pl.id)}" style="color:var(--rose);">Remove</button>
                  </div>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      ` : `
        <div class="empty card" style="padding:3.5rem 1rem;">
          <span class="empty-ico">[ Plans ]</span>
          <h3>No practice plans yet</h3>
          <p>Prepare your next session with target skills, duration and reps, so you step on the ice or floor with clear intention.</p>
          <button class="btn btn--primary btn--sm" id="emptyCreatePlanBtn">+ Create Practice Plan</button>
        </div>
      `}
    `;

    document.getElementById("createPlanBtn")?.addEventListener("click", () => openPlanModal(null, render));
    document.getElementById("emptyCreatePlanBtn")?.addEventListener("click", () => openPlanModal(null, render));

    main.querySelectorAll("[data-copy-plan]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pl = Store.getPlan(btn.dataset.copyPlan);
        if (!pl) return;
        const planSkills = (pl.skillIds || [])
          .map((id) => skills.find((k) => k.id === id))
          .filter(Boolean)
          .map((sk) => `- ${sk.name} (${(pl.targetReps || {})[sk.id] || 10} reps)`);
        const summary = [
          `${pl.name} (${pl.discipline || "General"})`,
          `Date: ${pl.date || "Flexible"} | Target: ${pl.durationMin || 60}m`,
          planSkills.length ? "Skills:\n" + planSkills.join("\n") : "",
          pl.notes ? "Notes: " + pl.notes : ""
        ].filter(Boolean).join("\n");
        copyText(summary, btn);
      });
    });

    main.querySelectorAll("[data-toggle-done]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.toggleDone;
        const pl = Store.getPlan(id);
        if (pl) {
          Store.updatePlan(id, { done: !pl.done });
          toast(pl.done ? "Plan marked active" : "Plan marked completed");
          render();
        }
      });
    });

    main.querySelectorAll("[data-edit-plan]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.editPlan;
        const pl = Store.getPlan(id);
        if (pl) openPlanModal(pl, render);
      });
    });

    main.querySelectorAll("[data-delete-plan]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.dataset.deletePlan;
        const ok = await confirmDialog({
          title: "Delete practice plan?",
          body: "This practice plan will be deleted. Any past sessions completed with it will stay in your timeline.",
          confirmLabel: "Delete Plan",
          danger: true
        });
        if (ok) {
          Store.deletePlan(id);
          toast("Plan deleted");
          render();
        }
      });
    });
  }

  render();
}

function openPlanModal(existing, onSaved) {
  const isEdit = Boolean(existing);
  const s = Store.get();
  const allSkills = s.skills;

  const data = existing || {
    name: "",
    discipline: "Figure Skating",
    date: new Date().toISOString().slice(0, 10),
    durationMin: 60,
    skillIds: [],
    targetReps: {},
    notes: ""
  };

  const html = `
    <form id="planForm">
      <div class="form-group">
        <label for="plName">Plan Name *</label>
        <input type="text" id="plName" required placeholder="e.g. Morning Spin Intensive and Edges" value="${esc(data.name)}" />
      </div>

      <div class="form-row">
        <div class="form-group">
          <label for="plDate">Target Date</label>
          <input type="date" id="plDate" value="${esc(data.date || "")}" />
        </div>

        <div class="form-group">
          <label for="plDuration">Target Duration (Minutes)</label>
          <input type="number" id="plDuration" min="10" max="300" step="5" value="${esc(data.durationMin || 60)}" />
        </div>
      </div>

      <div class="form-group">
        <label for="plDiscipline">Discipline</label>
        <select id="plDiscipline">${disciplineOptions(data.discipline)}</select>
      </div>

      <div class="form-group">
        <label>Select Skills to Practice (check to include and set target reps):</label>
        <div style="max-height:200px; overflow-y:auto; border:1px solid var(--border); border-radius:var(--radius-sm); padding:.6rem; background:var(--surface-2);">
          ${allSkills.length ? allSkills.map((sk) => {
            const isChecked = (data.skillIds || []).includes(sk.id);
            const reps = (data.targetReps || {})[sk.id] || "10";
            return `
              <div style="display:flex; align-items:center; justify-content:space-between; gap:.6rem; padding:.35rem 0; border-bottom:1px dashed var(--border);">
                <label style="display:flex; align-items:center; gap:.5rem; font-weight:500; font-size:.9rem; text-transform:none; cursor:pointer;">
                  <input type="checkbox" class="plan-skill-check" value="${esc(sk.id)}" ${isChecked ? "checked" : ""} />
                  ${esc(sk.name)} <span class="faint">(${esc(sk.category)})</span>
                </label>
                <div style="display:flex; align-items:center; gap:.3rem;">
                  <input type="number" class="plan-skill-reps" data-for-skill="${esc(sk.id)}" data-no-enter min="1" max="100" value="${esc(reps)}" style="width:65px; padding:.2rem .4rem; font-size:.8rem;" />
                  <span class="faint">reps</span>
                </div>
              </div>
            `;
          }).join("") : `<p class="faint">No skills created yet. You can add them under My Skills.</p>`}
        </div>
      </div>

      <div class="form-group">
        <label for="plNotes">Session Intentions and Warmup Notes</label>
        <textarea id="plNotes" placeholder="Warm up with 10 mins stroking, check edge depth before spins...">${esc(data.notes || "")}</textarea>
      </div>
    </form>
  `;

  showModal({
    title: isEdit ? "Edit Practice Plan" : "Create Practice Plan",
    size: "lg",
    html,
    confirmText: isEdit ? "Update Plan" : "Save Plan",
    onConfirm: (modalWrap, close) => {
      const form = modalWrap.querySelector("#planForm");
      const nameEl = modalWrap.querySelector("#plName");
      const durEl = modalWrap.querySelector("#plDuration");
      const confirmBtn = modalWrap.querySelector("[data-confirm]");

      clearFormFeedback(form);

      let valid = true;
      const name = nameEl.value.trim();
      const durationMin = parseInt(durEl.value || "0", 10);

      if (name.length < 3) {
        setFieldFeedback(nameEl, "Plan name must be at least 3 characters.", "error");
        valid = false;
      } else {
        setFieldFeedback(nameEl, "Valid plan name.", "success");
      }

      if (isNaN(durationMin) || durationMin < 10 || durationMin > 300) {
        setFieldFeedback(durEl, "Duration must be between 10 and 300 minutes.", "error");
        valid = false;
      } else {
        setFieldFeedback(durEl, "Valid duration.", "success");
      }

      if (!valid) {
        showFormBanner(form, "Please fix the highlighted fields before saving.", "error");
        return false;
      }

      const checkedSkillIds = [];
      const targetReps = {};

      modalWrap.querySelectorAll(".plan-skill-check:checked").forEach((chk) => {
        const id = chk.value;
        checkedSkillIds.push(id);
        const repsInput = modalWrap.querySelector(`.plan-skill-reps[data-for-skill="${id}"]`);
        targetReps[id] = parseInt(repsInput?.value || "10", 10);
      });

      const payload = {
        name,
        discipline: modalWrap.querySelector("#plDiscipline").value,
        date: modalWrap.querySelector("#plDate").value,
        durationMin,
        skillIds: checkedSkillIds,
        targetReps,
        notes: modalWrap.querySelector("#plNotes").value.trim(),
      };

      setButtonLoading(confirmBtn, true, "Saving...");
      setTimeout(() => {
        if (isEdit) {
          Store.updatePlan(existing.id, payload);
          toast("Practice plan updated.");
        } else {
          Store.addPlan(payload);
          toast("Practice plan created.");
        }
        setButtonLoading(confirmBtn, false);
        showFormBanner(form, isEdit ? "Practice plan updated." : "Practice plan created.", "success");
        onSaved();
        setTimeout(() => close(), 400);
      }, 200);

      return false;
    }
  });
}

initPlan();
