initChrome("progress");

function initProgress() {
  const main = document.getElementById("main");
  if (!main) return;

  const s = Store.get();
  const sessions = s.sessions;
  const attempts = s.attempts;
  const skills = s.skills;

  const totalMin = sessions.reduce((acc, cur) => acc + (cur.durationMin || 0), 0);
  const totalHours = (totalMin / 60).toFixed(1);
  const totalReps = attempts.length;
  const landedReps = attempts.filter((a) => a.outcome === "Landed").length;
  const overallRate = totalReps ? Math.round((landedReps / totalReps) * 100) : 0;

  const skillStats = skills.map((sk) => {
    const skAttempts = attempts.filter((a) => a.skillId === sk.id || a.skillName === sk.name);
    const count = skAttempts.length;
    const landed = skAttempts.filter((a) => a.outcome === "Landed").length;
    const rate = count ? Math.round((landed / count) * 100) : 0;
    return { skill: sk, count, landed, rate };
  }).filter((x) => x.count > 0).sort((a, b) => b.rate - a.rate || b.count - a.count);

  const weekBuckets = [];
  for (let w = 4; w >= 0; w--) {
    const start = new Date();
    start.setDate(start.getDate() - (w * 7) - ((start.getDay() + 6) % 7));
    start.setHours(0, 0, 0, 0);

    const end = new Date(start);
    end.setDate(end.getDate() + 7);

    const label = `W-${w === 0 ? "Now" : w}`;
    const weekSessions = sessions.filter((x) => {
      const d = new Date(x.date);
      return d >= start && d < end;
    });
    const mins = weekSessions.reduce((a, b) => a + (b.durationMin || 0), 0);
    weekBuckets.push({ label, hours: +(mins / 60).toFixed(1), mins });
  }

  const maxWeeklyHours = Math.max(3, ...weekBuckets.map((b) => b.hours));

  main.innerHTML = `
    <div class="page-head">
      <span class="kicker">Real Development Data</span>
      <h1>Progress & Analytics</h1>
      <p class="sub">Insights calculated directly from your recorded sessions and attempts. Watch consistency, flight time, and landing percentages compound.</p>
    </div>

    <div class="stat-grid">
      <div class="stat stat--accent">
        <div class="stat-num">${totalHours}h</div>
        <div class="stat-label">Total Skate Time</div>
      </div>
      <div class="stat">
        <div class="stat-num">${sessions.length}</div>
        <div class="stat-label">Sessions Completed</div>
      </div>
      <div class="stat">
        <div class="stat-num">${totalReps}</div>
        <div class="stat-label">Total Reps Logged</div>
      </div>
      <div class="stat">
        <div class="stat-num" style="color:#16a34a">${overallRate}%</div>
        <div class="stat-label">Overall Landing Rate</div>
      </div>
    </div>

    <div class="dash-grid">
      <div class="dash-col-7">
        <section class="card card--paper">
          <div class="section-title">
            <h2>Weekly Skate Volume</h2>
            <span class="hand">Hours on Ice / Floor</span>
          </div>

          <div class="analytics-chart-bar-grid">
            ${weekBuckets.map((wb) => {
              const heightPct = Math.min(100, Math.max(6, Math.round((wb.hours / maxWeeklyHours) * 100)));
              return `
                <div class="chart-col">
                  <span class="faint" style="font-size:.7rem; margin-bottom:.2rem;">${wb.hours}h</span>
                  <div class="chart-bar-rect" style="height:${heightPct}%;"></div>
                  <span class="chart-col-label">${esc(wb.label)}</span>
                </div>
              `;
            }).join("")}
          </div>
          <p class="faint" style="text-align:center; margin-top:.4rem;">Weekly skating volume over the last 5 weeks.</p>
        </section>

        <section class="card" style="margin-top:1.4rem;">
          <div class="section-title">
            <h2>Skills Accuracy Leaderboard</h2>
            <span class="hand">Sorted by landing %</span>
          </div>

          ${skillStats.length ? `
            <table class="skills-rank-table">
              <thead>
                <tr>
                  <th>Skill</th>
                  <th>Category</th>
                  <th>Attempts</th>
                  <th>Landed</th>
                  <th>Landing %</th>
                </tr>
              </thead>
              <tbody>
                ${skillStats.map((item) => `
                  <tr>
                    <td><strong>${esc(item.skill.name)}</strong></td>
                    <td><span class="chip" style="font-size:.7rem;">${esc(item.skill.category || "General")}</span></td>
                    <td>${item.count}</td>
                    <td>${item.landed}</td>
                    <td>
                      <span style="font-weight:600; color:${item.rate >= 70 ? "#16a34a" : "var(--accent)"}">${item.rate}%</span>
                    </td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          ` : `
            <div class="empty">
              <span class="empty-ico">[ Analytics ]</span>
              <p>Log attempts during live sessions to calculate individual skill landing rates.</p>
            </div>
          `}
        </section>
      </div>

      <div class="dash-col-5">
        <section class="card">
          <div class="section-title">
            <h2>Personal Records</h2>
            <span class="hand">Highlights</span>
          </div>

          <div style="display:flex; flex-direction:column; gap:.8rem; margin-top:.6rem;">
            <div class="skill-row">
              <span class="skill-dot" style="background:var(--star)"></span>
              <span class="skill-name">Longest Single Session</span>
              <span class="skill-meta">${sessions.length ? fmtDuration(Math.max(...sessions.map((s) => s.durationMin || 0))) : "-"}</span>
            </div>

            <div class="skill-row">
              <span class="skill-dot" style="background:var(--accent)"></span>
              <span class="skill-name">Most Reps in a Session</span>
              <span class="skill-meta">${sessions.length ? Math.max(0, ...sessions.map((s) => attempts.filter((a) => a.sessionId === s.id).length)) : "0"} reps</span>
            </div>

            <div class="skill-row">
              <span class="skill-dot" style="background:#16a34a"></span>
              <span class="skill-name">Clean Landings Total</span>
              <span class="skill-meta">${landedReps} landed</span>
            </div>
          </div>
        </section>

        <section class="card card--paper" style="margin-top:1.4rem;">
          <div class="section-title">
            <h2>Focus Recommendation</h2>
            <span class="hand">Coach Insight</span>
          </div>

          ${skillStats.find((x) => x.rate < 60) ? `
            <p style="font-size:.9rem; line-height:1.5;">
              Consider planning extra dedicated attempts for <strong>${esc(skillStats.find((x) => x.rate < 60).skill.name)}</strong> (currently at ${skillStats.find((x) => x.rate < 60).rate}% landing rate). Slow down entrance speed and check your shoulder counter-rotation.
            </p>
          ` : `
            <p style="font-size:.9rem; line-height:1.5;">
              Strong consistency across your tracked skills. When you are ready, add a new progression trick or combo from your video learning library.
            </p>
          `}
        </section>
      </div>
    </div>
  `;
}

initProgress();
