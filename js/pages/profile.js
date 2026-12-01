initChrome("profile");

function initProfile() {
  const main = document.getElementById("main");
  if (!main) return;

  function render() {
    const s = Store.get();
    const p = s.profile;
    const user = Store.currentUser();
    const sessions = s.sessions;
    const skills = s.skills;
    const totalMin = sessions.reduce((acc, cur) => acc + (cur.durationMin || 0), 0);
    const mastered = skills.filter((k) => k.status === "mastered" || k.status === "Mastered");

    main.innerHTML = `
      <div class="page-head">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:1rem;">
          <div>
            <span class="kicker">Skater Identity</span>
            <h1>Profile</h1>
            <p class="sub">Your personal skating identity, setup notes, disciplines, and overall journal totals.</p>
          </div>
          <div style="display:flex; gap:.6rem; flex-wrap:wrap; align-items:center;">
            <button class="copy-btn" type="button" id="copyProfileBtn">Copy Summary</button>
            <button class="btn btn--primary" id="editProfileBtn">Edit Profile</button>
          </div>
        </div>
      </div>

      <div class="profile-banner">
        <div class="avatar-wrap">
          ${p.avatar ? `<img src="${esc(p.avatar)}" alt="${esc(p.name)}" />` : initials(p.name)}
        </div>
        <div class="profile-meta">
          <h1>${esc(p.name || "Skater")}</h1>
          <p class="faint" style="font-size:1rem; margin-bottom:.4rem;">
            ${esc(p.level || "Intermediate Skater")} · ${(p.disciplines || ["Figure Skating"]).join(", ")}
            ${user ? ` · ${esc(user.email)}` : ""}
          </p>
          <p style="font-style:italic; max-width:54ch;">"${esc(p.bio || "No bio added yet.")}"</p>
          <div style="display:flex; gap:.5rem; flex-wrap:wrap; margin-top:.75rem;">
            ${user ? `
              <a class="btn btn--ghost btn--sm" href="login.html">Switch Account</a>
              <button type="button" class="btn btn--ghost btn--sm" id="profileLogoutBtn" style="color:var(--rose);">Log Out</button>
            ` : `
              <a class="btn btn--primary btn--sm" href="login.html">Log In</a>
              <a class="btn btn--sm" href="signup.html">Create Account</a>
            `}
          </div>
        </div>
      </div>

      <div class="stat-grid">
        <div class="stat">
          <div class="stat-num">${sessions.length}</div>
          <div class="stat-label">Total Sessions</div>
        </div>
        <div class="stat stat--accent">
          <div class="stat-num">${fmtDuration(totalMin)}</div>
          <div class="stat-label">Lifetime Skate Time</div>
        </div>
        <div class="stat">
          <div class="stat-num">${mastered.length}</div>
          <div class="stat-label">Skills Mastered</div>
        </div>
        <div class="stat">
          <div class="stat-num">${s.journal.length}</div>
          <div class="stat-label">Journal Milestones</div>
        </div>
      </div>

      <div class="dash-grid">
        <div class="dash-col-7">
          <section class="card card--paper">
            <div class="section-title">
              <h2>Current Primary Goal</h2>
              <span class="hand">Aspirations</span>
            </div>
            <p style="font-size:1.15rem; font-weight:500; margin-bottom:.5rem;">
              ${esc(p.goal || "Set a goal to keep you focused on session days.")}
            </p>
            <p class="faint">Weekly Target: <strong>${p.weeklyGoal || 3} sessions / week</strong></p>
          </section>

          <section class="card" style="margin-top:1.4rem;">
            <div class="section-title">
              <h2>Skate Gear and Equipment</h2>
              <span class="hand">Current setup</span>
            </div>
            <p style="font-size:.95rem; line-height:1.5;">${esc(p.gear || "Add details about your skates, boots, blades, or wheels.")}</p>
          </section>
        </div>

        <div class="dash-col-5">
          <section class="card">
            <div class="section-title">
              <h2>Disciplines</h2>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:.5rem; margin-top:.4rem;">
              ${(p.disciplines || ["Figure Skating"]).map((d) => `<span class="chip chip--accent" style="font-size:.85rem; padding:.35rem .8rem;">${esc(d)}</span>`).join("")}
            </div>
          </section>

          <figure class="polaroid" style="margin-top:1.4rem;">
            <img src="../assets/bg-hero.jpg" alt="Atmospheric skating photography" />
            <figcaption>${esc(p.name || "Skater")}'s journal</figcaption>
          </figure>
        </div>
      </div>
    `;

    document.getElementById("copyProfileBtn")?.addEventListener("click", (e) => {
      const summary = [
        `${p.name || "Skater"} (${p.level || "Intermediate"})`,
        `Disciplines: ${(p.disciplines || []).join(", ")}`,
        `Stats: ${sessions.length} sessions | ${fmtDuration(totalMin)} | ${mastered.length} mastered skills`,
        p.goal ? `Goal: ${p.goal}` : "",
        p.gear ? `Gear: ${p.gear}` : ""
      ].filter(Boolean).join("\n");
      copyText(summary, e.currentTarget);
    });

    document.getElementById("editProfileBtn")?.addEventListener("click", () => openProfileModal(render));

    document.getElementById("profileLogoutBtn")?.addEventListener("click", async () => {
      const ok = await confirmDialog({
        title: "Sign out of Skate Journal?",
        body: "Your local skating journal remains saved in this browser.",
        confirmLabel: "Log Out",
        danger: false
      });
      if (ok) {
        Store.logoutAccount();
        toast("Signed out.");
        window.location.href = "login.html";
      }
    });
  }

  render();
}

function openProfileModal(onSaved) {
  const p = Store.profile();

  const html = `
    <form id="profileForm">
      <div class="form-group">
        <label for="profName">Skater Name</label>
        <input type="text" id="profName" value="${esc(p.name || "")}" placeholder="Your name or skater handle" />
      </div>

      <div class="form-row">
        <div class="form-group">
          <label for="profLevel">Experience Level</label>
          <select id="profLevel">
            <option value="Beginner" ${p.level === "Beginner" ? "selected" : ""}>Beginner</option>
            <option value="Intermediate" ${p.level === "Intermediate" ? "selected" : ""}>Intermediate</option>
            <option value="Advanced" ${p.level === "Advanced" ? "selected" : ""}>Advanced</option>
            <option value="Competitive" ${p.level === "Competitive" ? "selected" : ""}>Competitive / Performer</option>
          </select>
        </div>

        <div class="form-group">
          <label for="profWeeklyGoal">Weekly Target Sessions</label>
          <input type="number" id="profWeeklyGoal" min="1" max="14" value="${p.weeklyGoal || 3}" />
        </div>
      </div>

      <div class="form-group">
        <label for="profDisciplines">Disciplines <span class="muted" style="text-transform:none; font-weight:normal;">(comma-separated)</span></label>
        <input type="text" id="profDisciplines" value="${esc((p.disciplines || []).join(", "))}" placeholder="Figure Skating, Roller / Quad, Dance" />
      </div>

      <div class="form-group">
        <label for="profGoal">Current Primary Goal</label>
        <input type="text" id="profGoal" value="${esc(p.goal || "")}" placeholder="e.g. Master clean Axel takeoff and sit spin" />
      </div>

      <div class="form-group">
        <label for="profBio">Personal Bio and Skating Philosophy</label>
        <textarea id="profBio" placeholder="What keeps you skating?">${esc(p.bio || "")}</textarea>
      </div>

      <div class="form-group">
        <label for="profGear">Skates and Gear Setup</label>
        <input type="text" id="profGear" value="${esc(p.gear || "")}" placeholder="Boots, blades, wheels, bearings..." />
      </div>

      <div class="form-group">
        <label for="profAvatarFile">Profile Avatar (Optional)</label>
        <input type="file" id="profAvatarFile" accept="image/*" />
        <input type="hidden" id="profAvatarData" value="${esc(p.avatar || "")}" />
      </div>
    </form>
  `;

  showModal({
    title: "Edit Skating Profile",
    size: "lg",
    html,
    confirmText: "Save Changes",
    onMount: (wrap) => {
      const fileInput = wrap.querySelector("#profAvatarFile");
      const hiddenInput = wrap.querySelector("#profAvatarData");
      fileInput.addEventListener("change", async (e) => {
        const file = e.target.files?.[0];
        if (file) {
          try {
            const dataUrl = await fileToResizedDataUrl(file);
            hiddenInput.value = dataUrl;
          } catch (err) {
            toast("Could not read image file.");
          }
        }
      });
    },
    onConfirm: (modalWrap, close) => {
      const form = modalWrap.querySelector("#profileForm");
      const nameEl = modalWrap.querySelector("#profName");
      const goalEl = modalWrap.querySelector("#profWeeklyGoal");
      const confirmBtn = modalWrap.querySelector("[data-confirm]");

      clearFormFeedback(form);

      let valid = true;
      const nameVal = nameEl.value.trim();
      const weeklyVal = parseInt(goalEl.value || "0", 10);

      if (nameVal.length < 2) {
        setFieldFeedback(nameEl, "Please enter a name (at least 2 characters).", "error");
        valid = false;
      } else {
        setFieldFeedback(nameEl, "Valid name.", "success");
      }

      if (isNaN(weeklyVal) || weeklyVal < 1 || weeklyVal > 14) {
        setFieldFeedback(goalEl, "Weekly target must be between 1 and 14 sessions.", "error");
        valid = false;
      } else {
        setFieldFeedback(goalEl, "Valid weekly target.", "success");
      }

      if (!valid) {
        showFormBanner(form, "Please fix the highlighted fields before saving.", "error");
        return false;
      }

      const disciplines = modalWrap.querySelector("#profDisciplines").value
        .split(",")
        .map((d) => d.trim())
        .filter(Boolean);

      setButtonLoading(confirmBtn, true, "Saving...");
      setTimeout(() => {
        Store.saveProfile({
          name: nameVal,
          level: modalWrap.querySelector("#profLevel").value,
          weeklyGoal: weeklyVal,
          disciplines,
          goal: modalWrap.querySelector("#profGoal").value.trim(),
          bio: modalWrap.querySelector("#profBio").value.trim(),
          gear: modalWrap.querySelector("#profGear").value.trim(),
          avatar: modalWrap.querySelector("#profAvatarData").value || ""
        });

        setButtonLoading(confirmBtn, false);
        showFormBanner(form, "Profile saved successfully.", "success");
        toast("Profile updated.");
        onSaved();
        setTimeout(() => close(), 400);
      }, 200);

      return false;
    }
  });
}

initProfile();
