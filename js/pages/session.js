initChrome("session");

let liveTimerInterval = null;

function initSession() {
  const main = document.getElementById("main");
  if (!main) return;

  const params = new URLSearchParams(window.location.search);
  const prefillPlanId = params.get("plan");
  const prefillSkillId = params.get("skill");

  function render() {
    const active = Store.activeSession();
    if (!active) {
      renderSessionSetup();
    } else {
      renderActiveSessionHUD();
    }
  }

  function renderSessionSetup() {
    const s = Store.get();
    const plans = s.plans.filter((p) => !p.done);
    const skills = s.skills;

    let selectedPlan = prefillPlanId ? s.plans.find((p) => p.id === prefillPlanId) : null;

    main.innerHTML = `
      <div class="page-head">
        <span class="kicker">Live Tracker</span>
        <h1>Skate Session</h1>
        <p class="sub">Track your live time on the ice or floor. Log attempts with a single tap: Landed, Almost, Unclean, Fell. Your session automatically recovers if the page refreshes.</p>
      </div>

      <div class="card card--paper" style="max-width:680px; margin:0 auto;">
        <h2 style="font-size:1.4rem; margin-bottom:1.2rem;">Ready to Skate?</h2>

        <div class="form-group">
          <label for="sessionDiscipline">Select Discipline</label>
          <select id="sessionDiscipline">${disciplineOptions("Figure Skating")}</select>
        </div>

        <div class="form-group">
          <label for="sessionPlan">Attach Practice Plan (Optional)</label>
          <select id="sessionPlan">
            <option value="">-- Open Skate / Free Practice --</option>
            ${plans.map((p) => `
              <option value="${esc(p.id)}" ${selectedPlan?.id === p.id ? "selected" : ""}>
                ${esc(p.name)} (${p.durationMin || 60}m)
              </option>
            `).join("")}
          </select>
        </div>

        <div class="form-group">
          <label for="sessionGoalMin">Target Duration (Minutes)</label>
          <input type="number" id="sessionGoalMin" value="${selectedPlan ? selectedPlan.durationMin || 60 : 60}" min="10" max="300" step="5" />
        </div>

        <div class="form-group">
          <label for="sessionNotes">Session Focus and Intentions</label>
          <input type="text" id="sessionNotes" placeholder="e.g. Focus on clean checked landings and deep edges" value="${esc(selectedPlan?.notes || "")}" />
        </div>

        <div style="margin-top:1.6rem; text-align:center;">
          <button class="btn btn--primary btn--lg" id="startSessionBtn" style="width:100%; justify-content:center;">
            Start Skating Session
          </button>
        </div>
      </div>
    `;

    document.getElementById("sessionPlan")?.addEventListener("change", (e) => {
      const pl = s.plans.find((p) => p.id === e.target.value);
      if (pl) {
        document.getElementById("sessionDiscipline").value = pl.discipline || "Figure Skating";
        document.getElementById("sessionGoalMin").value = pl.durationMin || 60;
        document.getElementById("sessionNotes").value = pl.notes || "";
      }
    });

    document.getElementById("startSessionBtn")?.addEventListener("click", () => {
      const planId = document.getElementById("sessionPlan").value || null;
      const pl = planId ? s.plans.find((p) => p.id === planId) : null;

      let plannedSkills = [];
      if (pl && pl.skillIds && pl.skillIds.length) {
        plannedSkills = pl.skillIds.map((id) => skills.find((k) => k.id === id)).filter(Boolean);
      } else if (prefillSkillId) {
        const sk = skills.find((k) => k.id === prefillSkillId);
        if (sk) plannedSkills = [sk];
      }

      if (!plannedSkills.length) {
        plannedSkills = skills.slice(0, 5);
      }

      const newSession = {
        id: "active_" + Date.now(),
        startTime: Date.now(),
        paused: false,
        pauseStart: null,
        totalPausedMs: 0,
        discipline: document.getElementById("sessionDiscipline").value,
        planId,
        plannedSkills,
        currentSkillId: plannedSkills.length ? plannedSkills[0].id : null,
        targetDurationMin: parseInt(document.getElementById("sessionGoalMin").value || "60", 10),
        notes: document.getElementById("sessionNotes").value.trim(),
        attempts: []
      };

      Store.saveActiveSession(newSession);
      toast("Session started. Have a great skate.");
      render();
    });
  }

  function renderActiveSessionHUD() {
    const s = Store.get();
    const skills = s.skills;
    const session = Store.activeSession();
    if (!session) return render();

    const currentSkill = skills.find((k) => k.id === session.currentSkillId) || session.plannedSkills?.[0] || { name: "General Skate", id: "gen" };

    const totalAttempts = session.attempts.length;
    const landedAttempts = session.attempts.filter((a) => a.outcome === "Landed").length;
    const landingRate = totalAttempts ? Math.round((landedAttempts / totalAttempts) * 100) : 0;

    let streak = 0;
    for (let i = session.attempts.length - 1; i >= 0; i--) {
      if (session.attempts[i].outcome === "Landed") streak++;
      else break;
    }

    main.innerHTML = `
      <div class="page-head">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:1rem;">
          <div>
            <span class="kicker">Live Skate Session</span>
            <h1>${esc(session.discipline || "Open Skate")}</h1>
          </div>
          <div style="display:flex; gap:.6rem;">
            <button class="btn btn--ghost" id="pauseResumeBtn">
              ${session.paused ? "Resume" : "Pause"}
            </button>
            <button class="btn btn--accent" id="endSessionBtn">
              Finish Session
            </button>
          </div>
        </div>
      </div>

      <div class="card live-hud">
        <div class="live-hud-top">
          <div style="display:flex; align-items:center; gap:.8rem;">
            <span class="live-pulse ${session.paused ? "paused" : ""}" aria-hidden="true"></span>
            <span class="live-timer-status">${session.paused ? "Paused" : "Skating in Progress"}</span>
          </div>
          <span class="faint">Target: ${session.targetDurationMin || 60}m</span>
        </div>

        <div class="live-timer-wrap">
          <div class="live-timer-digits" id="liveTimerDisplay">00:00:00</div>
        </div>

        <div class="stat-grid" style="margin-bottom:1.4rem;">
          <div class="stat">
            <div class="stat-num">${totalAttempts}</div>
            <div class="stat-label">Total Reps</div>
          </div>
          <div class="stat stat--accent">
            <div class="stat-num">${landedAttempts}</div>
            <div class="stat-label">Landed</div>
          </div>
          <div class="stat">
            <div class="stat-num">${landingRate}%</div>
            <div class="stat-label">Landing Rate</div>
          </div>
          <div class="stat">
            <div class="stat-num" style="color:var(--star)">${streak}</div>
            <div class="stat-label">Landed Streak</div>
          </div>
        </div>

        <div class="live-skill-selector">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:.5rem; margin-bottom:.6rem;">
            <label style="font-size:.82rem; font-weight:700; text-transform:uppercase; color:var(--text-soft);">
              Currently Practising:
            </label>
            <span class="chip chip--accent">${esc(currentSkill.category || "Skill")}</span>
          </div>
          <select id="activeSkillSwitcher" style="font-weight:600; font-size:1.05rem;">
            ${(skills.length ? skills : (session.plannedSkills || [])).map((sk) => `
              <option value="${esc(sk.id)}" ${sk.id === session.currentSkillId ? "selected" : ""}>
                ${esc(sk.name)} (${esc(sk.category || "General")})
              </option>
            `).join("")}
            ${!skills.length && !(session.plannedSkills || []).length ? `<option value="gen">General Skate</option>` : ""}
          </select>
        </div>

        <h3 style="font-size:.9rem; text-transform:uppercase; letter-spacing:.06em; color:var(--text-faint); margin-bottom:.6rem;">
          Log Attempt for "${esc(currentSkill.name)}"
        </h3>

        <div class="live-outcome-grid">
          <button class="outcome-btn outcome-btn--landed" data-log-outcome="Landed">
            <span class="outcome-btn-ico">&check;</span>
            <span>Landed</span>
          </button>
          <button class="outcome-btn outcome-btn--almost" data-log-outcome="Almost">
            <span class="outcome-btn-ico">~</span>
            <span>Almost</span>
          </button>
          <button class="outcome-btn outcome-btn--unclean" data-log-outcome="Unclean">
            <span class="outcome-btn-ico">--</span>
            <span>Not Clean</span>
          </button>
          <button class="outcome-btn outcome-btn--fell" data-log-outcome="Fell">
            <span class="outcome-btn-ico">&times;</span>
            <span>Fell</span>
          </button>
          <button class="outcome-btn outcome-btn--skipped" data-log-outcome="Skipped">
            <span class="outcome-btn-ico">&rarr;</span>
            <span>Skipped</span>
          </button>
        </div>

        <div style="margin-top:1.4rem;">
          <h4 style="font-size:.82rem; text-transform:uppercase; letter-spacing:.05em; color:var(--text-faint); margin-bottom:.5rem;">
            Recent Attempts in this Session (${session.attempts.length})
          </h4>
          <div class="attempt-stream">
            ${session.attempts.length ? session.attempts.slice(-10).reverse().map((a) => `
              <div class="attempt-entry attempt-entry--${(a.outcome || "").toLowerCase()}">
                <div>
                  <strong>${esc(a.skillName)}</strong>: <span style="font-weight:600;">${esc(a.outcome)}</span>
                  ${a.note ? `<span class="faint"> - ${esc(a.note)}</span>` : ""}
                </div>
                <span class="faint">${timeAgo(a.ts)}</span>
              </div>
            `).join("") : `<p class="faint muted" style="padding:.5rem; margin:0;">No attempts recorded yet. Click an outcome button above after each rep.</p>`}
          </div>
        </div>
      </div>
    `;

    updateTimerDigits();
    if (!liveTimerInterval) {
      liveTimerInterval = setInterval(updateTimerDigits, 1000);
    }

    document.getElementById("activeSkillSwitcher")?.addEventListener("change", (e) => {
      session.currentSkillId = e.target.value;
      Store.saveActiveSession(session);
      render();
    });

    document.getElementById("pauseResumeBtn")?.addEventListener("click", () => {
      if (session.paused) {
        if (session.pauseStart) {
          session.totalPausedMs = (session.totalPausedMs || 0) + (Date.now() - session.pauseStart);
          session.pauseStart = null;
        }
        session.paused = false;
        toast("Session resumed.");
      } else {
        session.paused = true;
        session.pauseStart = Date.now();
        toast("Session paused.");
      }
      Store.saveActiveSession(session);
      render();
    });

    main.querySelectorAll("[data-log-outcome]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const outcome = btn.dataset.logOutcome;
        const attempt = {
          id: "att_" + Date.now() + Math.random().toString(36).slice(2, 6),
          skillId: currentSkill.id,
          skillName: currentSkill.name,
          outcome,
          ts: new Date().toISOString()
        };

        session.attempts.push(attempt);
        Store.saveActiveSession(session);
        toast(`Logged ${outcome} for ${currentSkill.name}`);
        render();
      });
    });

    document.getElementById("endSessionBtn")?.addEventListener("click", () => {
      endSessionFlow(session);
    });
  }

  function updateTimerDigits() {
    const session = Store.activeSession();
    const display = document.getElementById("liveTimerDisplay");
    if (!session || !display) return;

    let elapsedMs = 0;
    if (session.paused && session.pauseStart) {
      elapsedMs = session.pauseStart - session.startTime - (session.totalPausedMs || 0);
    } else {
      elapsedMs = Date.now() - session.startTime - (session.totalPausedMs || 0);
    }
    if (elapsedMs < 0) elapsedMs = 0;

    const totalSec = Math.floor(elapsedMs / 1000);
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;

    const pad = (n) => String(n).padStart(2, "0");
    display.textContent = `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  }

  function endSessionFlow(session) {
    if (liveTimerInterval) {
      clearInterval(liveTimerInterval);
      liveTimerInterval = null;
    }

    let elapsedMs = 0;
    if (session.paused && session.pauseStart) {
      elapsedMs = session.pauseStart - session.startTime - (session.totalPausedMs || 0);
    } else {
      elapsedMs = Date.now() - session.startTime - (session.totalPausedMs || 0);
    }
    const finalMinutes = Math.max(1, Math.round(elapsedMs / 60000));

    const totalAttempts = session.attempts.length;
    const landedCount = session.attempts.filter((a) => a.outcome === "Landed").length;
    const rate = totalAttempts ? Math.round((landedCount / totalAttempts) * 100) : 0;

    const html = `
      <form id="finishSessionForm" novalidate>
        <p style="font-size:1.05rem; margin-bottom:1.2rem;">
          Session completed: <strong>${fmtDuration(finalMinutes)}</strong> of practice.
        </p>

        <div class="stat-grid" style="margin-bottom:1.2rem;">
          <div class="stat">
            <div class="stat-num">${totalAttempts}</div>
            <div class="stat-label">Reps Attempted</div>
          </div>
          <div class="stat stat--accent">
            <div class="stat-num">${landedCount}</div>
            <div class="stat-label">Landed</div>
          </div>
          <div class="stat">
            <div class="stat-num">${rate}%</div>
            <div class="stat-label">Success Rate</div>
          </div>
        </div>

        <div class="form-group">
          <label for="finishNotes">Session Reflection and Journal Notes</label>
          <textarea id="finishNotes" placeholder="How did the practice feel? What clicked today? What needs attention next time?">${esc(session.notes || "")}</textarea>
        </div>

        <div class="form-group">
          <label style="display:flex; align-items:center; gap:.5rem; font-weight:500; text-transform:none; cursor:pointer;">
            <input type="checkbox" id="createMilestoneCheck" />
            Mark this session as a Milestone on my timeline
          </label>
        </div>
      </form>
    `;

    showModal({
      title: "Complete Skating Session",
      size: "lg",
      html,
      confirmText: "Save and Record to Journal",
      onConfirm: (modalWrap, close) => {
        const form = modalWrap.querySelector("#finishSessionForm");
        const confirmBtn = modalWrap.querySelector("[data-confirm]");
        const notes = modalWrap.querySelector("#finishNotes").value.trim();
        const isMilestone = modalWrap.querySelector("#createMilestoneCheck").checked;

        clearFormFeedback(form);
        setButtonLoading(confirmBtn, true, "Archiving...");

        setTimeout(() => {
          const newSessionRecord = {
            date: new Date(session.startTime).toISOString(),
            durationMin: finalMinutes,
            discipline: session.discipline || "Figure Skating",
            planId: session.planId || null,
            notes,
            attempts: session.attempts
          };

          Store.addSession(newSessionRecord);

          session.attempts.forEach((att) => {
            Store.logAttempt({
              sessionId: newSessionRecord.id,
              skillId: att.skillId,
              skillName: att.skillName,
              outcome: att.outcome,
              note: att.note || "",
              ts: att.ts
            });
          });

          if (isMilestone) {
            Store.addJournalEntry({
              date: new Date().toISOString().slice(0, 10),
              title: `Milestone: ${session.discipline} Session`,
              body: notes || `Completed a session of ${fmtDuration(finalMinutes)} with ${landedCount} landed tricks.`,
              kind: "milestone",
              tag: session.discipline
            });
          }

          if (session.planId) {
            Store.updatePlan(session.planId, { done: true });
          }

          Store.clearActiveSession();
          setButtonLoading(confirmBtn, false);
          showFormBanner(form, "Session saved to your timeline.", "success");
          toast("Session successfully archived.");
          setTimeout(() => {
            close();
            window.location.href = "timeline.html";
          }, 450);
        }, 250);

        return false;
      }
    });
  }

  render();
}

initSession();
