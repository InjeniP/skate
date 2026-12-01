initChrome("home");

function initHome() {
  const main = document.getElementById("main");
  if (!main) return;

  const s = Store.get();
  const p = s.profile;
  const name = p.name || "Skater";
  const sessions = s.sessions;
  const totalMin = sessions.reduce((a, x) => a + (x.durationMin || 0), 0);

  const skillsLearning = s.skills.filter((k) => k.status === "learning" || k.status === "practising" || k.status === "Currently Practising");
  const skillsMastered = s.skills.filter((k) => k.status === "mastered" || k.status === "learned" || k.status === "Mastered");
  const recentSessions = sessions.slice(0, 4);
  const recentTutorials = s.tutorials.slice(0, 3);
  const upcomingPlans = s.plans.filter((pl) => !pl.done).slice(0, 3);
  const milestones = s.journal.filter((j) => j.kind === "milestone").slice(0, 4);

  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
  weekStart.setHours(0, 0, 0, 0);
  const weeklyTarget = p.weeklyGoal || 3;
  const thisWeek = sessions.filter((x) => new Date(x.date) >= weekStart).length;
  const weekPct = Math.min(100, Math.round((thisWeek / weeklyTarget) * 100));

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 5) return "Up late";
    if (h < 12) return "Good morning";
    if (h < 18) return "Good afternoon";
    return "Good evening";
  };

  const stat = (num, label, accent = false) => `
    <div class="stat ${accent ? "stat--accent" : ""}">
      <div class="stat-num">${num}</div>
      <div class="stat-label">${label}</div>
    </div>`;

  main.innerHTML = `
    <section class="hero">
      <span class="kicker hand" style="font-size:1.4rem; color:var(--accent);">Skate Journal</span>
      <h1 class="hero-greeting">${greeting()}, <em>${esc(name)}</em>.</h1>
      <p class="hero-sub">Your personal skating universe: save tutorials, plan sessions, log every attempt, and watch yourself grow.</p>
      <div style="display:flex; flex-wrap:wrap; gap:.8rem; margin-top:.5rem;">
        <a class="btn btn--primary btn--lg" href="session.html">Start Skating Session</a>
        <a class="btn btn--ghost" href="plan.html">Plan a session &rarr;</a>
        <a class="btn btn--ghost" href="learn.html">Browse library &rarr;</a>
      </div>
      <p class="hero-quote">"The little wins count double on skates."</p>
    </section>

    <div class="stat-grid">
      ${stat(sessions.length, "sessions logged")}
      ${stat(fmtDuration(totalMin), "total skate time", true)}
      ${stat(skillsLearning.length, "skills in progress")}
      ${stat(skillsMastered.length, "skills mastered")}
    </div>

    <div class="dash-grid">
      <div class="dash-col-7">
        <section class="card card--paper">
          <div class="section-title">
            <h2>Weekly Goal</h2>
            <span class="hand">${thisWeek} of ${weeklyTarget} sessions</span>
          </div>
          <div class="goal-bar" role="progressbar" aria-valuenow="${weekPct}" aria-valuemin="0" aria-valuemax="100">
            <div class="goal-fill" style="width:${weekPct}%"></div>
          </div>
          <p class="faint" style="margin:.7rem 0 0">
            ${thisWeek >= weeklyTarget
              ? "Weekly goal achieved. You are building consistent momentum."
              : `${weeklyTarget - thisWeek} more session${weeklyTarget - thisWeek === 1 ? "" : "s"} to hit your weekly target.`}
          </p>
        </section>

        <section class="card" style="margin-top:1.4rem">
          <div class="section-title">
            <h2>Currently Practising</h2>
            <a class="btn btn--ghost btn--sm" href="skills.html">all skills &rarr;</a>
          </div>
          ${skillsLearning.length ? skillsLearning.map((k) => `
            <div class="skill-row">
              <span class="skill-dot"></span>
              <span class="skill-name">${esc(k.name)}</span>
              <span class="chip">${esc(k.discipline || "General")}</span>
              <span class="skill-meta">${esc(k.difficulty || "Intermediate")}</span>
            </div>`).join("")
          : `<div class="empty">
               <span class="empty-ico">[ Skills ]</span>
               <p>No skills in progress yet. Add a skill to your learning library.</p>
               <a class="btn btn--sm btn--primary" href="skills.html">+ Add a skill</a>
             </div>`}
        </section>

        <section class="card" style="margin-top:1.4rem">
          <div class="section-title">
            <h2>Recent Sessions</h2>
            <a class="btn btn--ghost btn--sm" href="timeline.html">full timeline &rarr;</a>
          </div>
          ${recentSessions.length ? recentSessions.map((x) => `
            <div class="skill-row">
              <span class="skill-dot" style="background:var(--star)"></span>
              <span class="skill-name">${esc(x.discipline || "Open Skate")}</span>
              <span class="skill-meta">${fmtDate(x.date)} · ${fmtDuration(x.durationMin)}</span>
            </div>`).join("")
          : `<div class="empty">
               <span class="empty-ico">[ Sessions ]</span>
               <p>Nothing logged yet. Your first session will appear here.</p>
               <a class="btn btn--sm btn--primary" href="session.html">Start your first session</a>
             </div>`}
        </section>
      </div>

      <div class="dash-col-5">
        <section class="card">
          <div class="section-title">
            <h2>Saved Tutorials</h2>
            <a class="btn btn--ghost btn--sm" href="learn.html">library &rarr;</a>
          </div>
          ${recentTutorials.length ? recentTutorials.map((t) => `
            <div class="skill-row">
              <span class="skill-dot" style="background:var(--accent)"></span>
              <span class="skill-name" style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap">${esc(t.title)}</span>
              <span class="chip">${esc(t.platform || "video")}</span>
            </div>`).join("")
          : `<div class="empty">
               <span class="empty-ico">[ Tutorials ]</span>
               <p>Save tutorials from TikTok, YouTube, or Reels to reference at the rink.</p>
               <a class="btn btn--sm btn--primary" href="learn.html">+ Save a tutorial</a>
             </div>`}
        </section>

        <section class="card" style="margin-top:1.4rem">
          <div class="section-title">
            <h2>Upcoming Plans</h2>
            <a class="btn btn--ghost btn--sm" href="plan.html">planner &rarr;</a>
          </div>
          ${upcomingPlans.length ? upcomingPlans.map((pl) => `
            <div class="skill-row">
              <span class="skill-dot" style="background:var(--star)"></span>
              <span class="skill-name">${esc(pl.name)}</span>
              <span class="skill-meta">${fmtDate(pl.date)}${pl.durationMin ? " · " + fmtDuration(pl.durationMin) : ""}</span>
            </div>`).join("")
          : `<div class="empty">
               <span class="empty-ico">[ Plans ]</span>
               <p>No upcoming plans. Sketch out skills and reps before your next skate.</p>
               <a class="btn btn--sm btn--primary" href="plan.html">+ New plan</a>
             </div>`}
        </section>

        <section class="card card--paper" style="margin-top:1.4rem">
          <div class="section-title">
            <h2>Milestones & Highlights</h2>
            <a class="btn btn--ghost btn--sm" href="timeline.html">journal &rarr;</a>
          </div>
          ${milestones.length ? milestones.map((m) => `
            <div class="milestone">
              <span class="milestone-date">${fmtDate(m.date)}</span>
              <div class="milestone-body">
                <div class="milestone-title">${esc(m.title)}</div>
                ${m.body ? `<div class="milestone-note">${esc(m.body)}</div>` : ""}
              </div>
            </div>`).join("")
          : `<div class="empty">
               <span class="empty-ico">[ Highlights ]</span>
               <p>Mark first clean spins, first jump landings, and breakthrough sessions.</p>
             </div>`}
        </section>
      </div>
    </div>
  `;
}

initHome();
