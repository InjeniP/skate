const DB_KEY = "skatearchive.v1";
const ACTIVE_SESSION_KEY = "skatearchive.active_session";
const COOKIE_CONSENT_KEY = "skatearchive.cookie_consent";
const UTM_KEY = "skatearchive.utm";
const ACCOUNTS_KEY = "skatearchive.accounts";
const AUTH_SESSION_KEY = "skatearchive.auth_session";
const SITE_LAST_UPDATED = "2026-12-01";

const defaultState = () => ({
  profile: {
    name: "",
    avatar: "",
    disciplines: [],
    level: "",
    goal: "",
    bio: "",
    gear: "",
    weeklyGoal: 3,
  },
  sessions: [],
  attempts: [],
  skills: [],
  tutorials: [],
  collections: [],
  plans: [],
  journal: [],
  goals: [],
  contactMessages: [],
  settings: {
    theme: "light",
    outcomes: ["Landed", "Almost", "Unclean", "Fell", "Skipped"],
    passcodeHint: "",
    hasPasscode: false,
    passcodeHash: "",
  },
  lastUpdated: new Date().toISOString(),
});

const sampleState = () => {
  const base = defaultState();
  base.skills = [
    {
      id: "sk-waltz",
      name: "Waltz Jump",
      discipline: "Figure Skating",
      category: "Jumps",
      difficulty: "Beginner",
      status: "mastered",
      notes: "Step forward onto a clean outside edge, commit the free leg swing, and hold a strong checked landing.",
      createdAt: "2026-08-10T10:00:00.000Z"
    },
    {
      id: "sk-scratch",
      name: "Forward Scratch Spin",
      discipline: "Figure Skating",
      category: "Spins",
      difficulty: "Intermediate",
      status: "practising",
      notes: "Hook the entrance edge deep, let the spin centre onto the rocker before pulling arms tight into the chest.",
      createdAt: "2026-08-15T11:00:00.000Z"
    },
    {
      id: "sk-sit",
      name: "Sit Spin",
      discipline: "Figure Skating",
      category: "Spins",
      difficulty: "Intermediate",
      status: "learning",
      notes: "Aim for thigh parallel to the ice surface, chest lifted, free foot pointed forward.",
      createdAt: "2026-09-01T09:30:00.000Z"
    },
    {
      id: "sk-3turn",
      name: "Forward Inside 3-Turn",
      discipline: "Figure Skating",
      category: "Edge work",
      difficulty: "Beginner",
      status: "mastered",
      notes: "Keep shoulders aligned and counter-rotated; let the blade do the turn smoothly without jerking.",
      createdAt: "2026-07-20T08:00:00.000Z"
    },
    {
      id: "sk-mohawk",
      name: "Open Mohawk Sequence",
      discipline: "Figure Skating",
      category: "Footwork",
      difficulty: "Beginner",
      status: "learned",
      notes: "Heel-to-instep transition with relaxed knees and even weight distribution.",
      createdAt: "2026-08-01T12:00:00.000Z"
    },
    {
      id: "sk-crossover",
      name: "Backward Crosscuts & Power Pulls",
      discipline: "Roller / Quad",
      category: "Transitions",
      difficulty: "Beginner",
      status: "mastered",
      notes: "Deep knee bend, generate speed through the under-push, look into the circle.",
      createdAt: "2026-07-15T15:00:00.000Z"
    },
    {
      id: "sk-spread",
      name: "Spread Eagle",
      discipline: "Figure Skating",
      category: "Artistic skating",
      difficulty: "Intermediate",
      status: "learning",
      notes: "Open the hips from the pelvic girdle, weight evenly centered on inside edges.",
      createdAt: "2026-09-10T14:00:00.000Z"
    },
    {
      id: "sk-salchow",
      name: "Single Salchow",
      discipline: "Figure Skating",
      category: "Jumps",
      difficulty: "Intermediate",
      status: "practising",
      notes: "Hold the back inside edge check firmly before scooping the three-turn and snapping.",
      createdAt: "2026-09-20T10:15:00.000Z"
    }
  ];

  base.tutorials = [
    {
      id: "tut-1",
      title: "How to Centre a Scratch Spin and Stop Travelling",
      url: "https://www.youtube.com/watch?v=kYJvM9B8zJk",
      platform: "youtube",
      discipline: "Figure Skating",
      category: "Spins",
      difficulty: "Intermediate",
      status: "Currently Practising",
      notes: "Coach tip: ride the entrance curve longer than you think before hooking.",
      tags: ["spins", "ice", "technique"],
      createdAt: "2026-10-02T10:00:00.000Z"
    },
    {
      id: "tut-2",
      title: "Waltz Jump: Fixing Pre-rotation and Floating Landings",
      url: "https://www.youtube.com/watch?v=LXb3EKWsInQ",
      platform: "youtube",
      discipline: "Figure Skating",
      category: "Jumps",
      difficulty: "Beginner",
      status: "Mastered",
      notes: "Step straight into the take-off. Head stays up, arms come through at 90 degrees.",
      tags: ["jumps", "air position"],
      createdAt: "2026-09-12T09:00:00.000Z"
    },
    {
      id: "tut-3",
      title: "Edges and Turns: Inside and Outside 3-Turn Masterclass",
      url: "https://www.youtube.com/watch?v=7WT3hEomc14",
      platform: "youtube",
      discipline: "Figure Skating",
      category: "Edge work",
      difficulty: "Beginner",
      status: "Learned",
      notes: "Remember the rhythm: press edge, rise on ball of foot, check shoulders opposite.",
      tags: ["edges", "turns", "foundation"],
      createdAt: "2026-09-28T16:00:00.000Z"
    },
    {
      id: "tut-4",
      title: "Roller Dance Footwork: Smooth Downtown and Mohawk Flow",
      url: "https://www.tiktok.com/@skater/video/7123456789",
      platform: "tiktok",
      discipline: "Roller / Quad",
      category: "Footwork",
      difficulty: "Intermediate",
      status: "Want to Learn",
      notes: "Soft knees on the weight transfer; keep the ribcage lifted over the hips.",
      tags: ["roller", "dance", "transitions"],
      createdAt: "2026-10-15T18:00:00.000Z"
    },
    {
      id: "tut-5",
      title: "Sit Spin Depth Drills and Free Leg Control",
      url: "https://www.instagram.com/reel/Cx123456789/",
      platform: "instagram",
      discipline: "Figure Skating",
      category: "Spins",
      difficulty: "Intermediate",
      status: "Currently Practising",
      notes: "Do off-ice pistol squats to build glute and quad endurance for deeper sits.",
      tags: ["spins", "flexibility", "off-ice"],
      createdAt: "2026-10-25T11:30:00.000Z"
    }
  ];

  base.plans = [
    {
      id: "pl-1",
      name: "Morning Edge & Spin Intensive",
      discipline: "Figure Skating",
      date: "2026-11-28",
      durationMin: 60,
      skillIds: ["sk-3turn", "sk-scratch", "sk-sit"],
      targetReps: { "sk-3turn": 10, "sk-scratch": 12, "sk-sit": 8 },
      notes: "15 min stroking and edge warmup, then drill spins in clusters of 3 with rest.",
      done: true,
      createdAt: "2026-11-27T18:00:00.000Z"
    },
    {
      id: "pl-2",
      name: "Jump Consistency & Rotation Drills",
      discipline: "Figure Skating",
      date: "2026-12-02",
      durationMin: 50,
      skillIds: ["sk-waltz", "sk-salchow", "sk-spread"],
      targetReps: { "sk-waltz": 10, "sk-salchow": 12, "sk-spread": 5 },
      notes: "Video tape landing checks from the side boards. Focus on knee absorption.",
      done: false,
      createdAt: "2026-11-29T20:00:00.000Z"
    }
  ];

  base.sessions = [
    {
      id: "ses-1",
      date: "2026-11-28T09:30:00.000Z",
      durationMin: 60,
      discipline: "Figure Skating",
      planId: "pl-1",
      notes: "Clean crisp ice today. Centred the scratch spin for 6 full revs without drifting. Sit spin is getting lower.",
      attempts: []
    },
    {
      id: "ses-2",
      date: "2026-11-25T17:15:00.000Z",
      durationMin: 45,
      discipline: "Figure Skating",
      planId: null,
      notes: "Worked on single Salchow entry. Leaned back on the first 2 attempts, then adjusted shoulders and landed 3 clean.",
      attempts: []
    },
    {
      id: "ses-3",
      date: "2026-11-21T11:00:00.000Z",
      durationMin: 75,
      discipline: "Roller / Quad",
      planId: null,
      notes: "Outdoor rink sunset session. Backward crosscuts felt fast and effortless with the new wheels.",
      attempts: []
    },
    {
      id: "ses-4",
      date: "2026-11-17T08:00:00.000Z",
      durationMin: 50,
      discipline: "Figure Skating",
      planId: null,
      notes: "Quiet morning freestyle session. Practised inside 3-turns and mohawk sequences across both directions.",
      attempts: []
    }
  ];

  base.attempts = [
    { id: "at-1", sessionId: "ses-1", skillId: "sk-3turn", skillName: "Forward Inside 3-Turn", outcome: "Landed", note: "Smooth entry", ts: "2026-11-28T09:40:00.000Z" },
    { id: "at-2", sessionId: "ses-1", skillId: "sk-3turn", skillName: "Forward Inside 3-Turn", outcome: "Landed", note: "Clean check", ts: "2026-11-28T09:42:00.000Z" },
    { id: "at-3", sessionId: "ses-1", skillId: "sk-scratch", skillName: "Forward Scratch Spin", outcome: "Landed", note: "6 solid revolutions centred", ts: "2026-11-28T09:50:00.000Z" },
    { id: "at-4", sessionId: "ses-1", skillId: "sk-scratch", skillName: "Forward Scratch Spin", outcome: "Almost", note: "Slight travel on entry", ts: "2026-11-28T09:53:00.000Z" },
    { id: "at-5", sessionId: "ses-1", skillId: "sk-scratch", skillName: "Forward Scratch Spin", outcome: "Landed", note: "Fast tight rotation", ts: "2026-11-28T09:56:00.000Z" },
    { id: "at-6", sessionId: "ses-1", skillId: "sk-sit", skillName: "Sit Spin", outcome: "Unclean", note: "Need deeper knee bend", ts: "2026-11-28T10:10:00.000Z" },
    { id: "at-7", sessionId: "ses-1", skillId: "sk-sit", skillName: "Sit Spin", outcome: "Landed", note: "Hit parallel depth for 3 revs", ts: "2026-11-28T10:15:00.000Z" },
    { id: "at-8", sessionId: "ses-2", skillId: "sk-salchow", skillName: "Single Salchow", outcome: "Fell", note: "Leaned too far back", ts: "2026-11-25T17:25:00.000Z" },
    { id: "at-9", sessionId: "ses-2", skillId: "sk-salchow", skillName: "Single Salchow", outcome: "Almost", note: "Step out on landing", ts: "2026-11-25T17:28:00.000Z" },
    { id: "at-10", sessionId: "ses-2", skillId: "sk-salchow", skillName: "Single Salchow", outcome: "Landed", note: "Clean checked landing", ts: "2026-11-25T17:35:00.000Z" },
    { id: "at-11", sessionId: "ses-2", skillId: "sk-salchow", skillName: "Single Salchow", outcome: "Landed", note: "Solid height and flow", ts: "2026-11-25T17:40:00.000Z" },
    { id: "at-12", sessionId: "ses-3", skillId: "sk-crossover", skillName: "Backward Crosscuts & Power Pulls", outcome: "Landed", note: "Fast and continuous", ts: "2026-11-21T11:20:00.000Z" },
    { id: "at-13", sessionId: "ses-3", skillId: "sk-crossover", skillName: "Backward Crosscuts & Power Pulls", outcome: "Landed", note: "Smooth underpush", ts: "2026-11-21T11:35:00.000Z" }
  ];

  base.journal = [
    {
      id: "j-1",
      date: "2026-11-28",
      title: "Centred Scratch Spin Milestone",
      body: "After weeks of chasing the hook, I finally held a stable 6-revolution scratch spin with my arms locked at my chest without travelling across the ice.",
      kind: "milestone",
      tag: "Spins",
      photo: "../assets/bg-hero.jpg",
      createdAt: "2026-11-28T12:00:00.000Z"
    },
    {
      id: "j-2",
      date: "2026-11-20",
      title: "New Coronation Ace Blades Mounted",
      body: "Upgraded to 8-foot rocker John Wilson Coronation Ace blades. The rocker feels so much crisper on 3-turns and spins compared to beginner blades.",
      kind: "gear",
      tag: "Equipment",
      photo: "",
      createdAt: "2026-11-20T14:30:00.000Z"
    },
    {
      id: "j-3",
      date: "2026-11-10",
      title: "First Time Skating Backwards Confidently",
      body: "Skated full laps backwards with continuous power crosscuts around the entire outer perimeter without looking at my skates once.",
      kind: "milestone",
      tag: "Confidence",
      photo: "",
      createdAt: "2026-11-10T16:00:00.000Z"
    }
  ];

  base.collections = [
    { id: "col-1", name: "Figure Skating Spins", createdAt: "2026-08-01T00:00:00.000Z" },
    { id: "col-2", name: "Jump Fundamentals", createdAt: "2026-08-01T00:00:00.000Z" },
    { id: "col-3", name: "Roller & Dance Drills", createdAt: "2026-08-01T00:00:00.000Z" }
  ];

  return base;
};

let cache = null;

function load() {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      cache = {
        ...defaultState(),
        ...parsed,
        settings: { ...defaultState().settings, ...(parsed.settings || {}) },
        profile: { ...defaultState().profile, ...(parsed.profile || {}) },
      };
    } else {
      cache = defaultState();
      save();
    }
  } catch {
    cache = defaultState();
  }
  return cache;
}

function save() {
  try {
    if (cache) cache.lastUpdated = new Date().toISOString();
    localStorage.setItem(DB_KEY, JSON.stringify(cache));
  } catch (err) {
    console.warn("Storage quota exceeded or unavailable:", err);
  }
}

const uid = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

const Store = {
  SITE_LAST_UPDATED,
  get: load,

  reset() {
    cache = defaultState();
    localStorage.removeItem(DB_KEY);
    save();
    return cache;
  },

  loadSample() {
    cache = sampleState();
    save();
    return cache;
  },

  update(mutator) {
    const state = load();
    mutator(state);
    save();
    return state;
  },

  lastUpdated() {
    return load().lastUpdated || SITE_LAST_UPDATED;
  },

  profile() { return load().profile; },
  saveProfile(patch) {
    return this.update((s) => Object.assign(s.profile, patch));
  },

  sessions() { return load().sessions.slice().sort((a, b) => b.date.localeCompare(a.date)); },
  addSession(s) {
    return this.update((st) => {
      s.id = s.id || uid();
      s.attempts = s.attempts || [];
      st.sessions.push(s);
    });
  },
  getSession(id) { return load().sessions.find((s) => s.id === id); },
  deleteSession(id) {
    return this.update((st) => {
      st.sessions = st.sessions.filter((s) => s.id !== id);
      st.attempts = st.attempts.filter((a) => a.sessionId !== id);
    });
  },

  attempts() { return load().attempts; },
  logAttempt(a) {
    return this.update((st) => {
      a.id = a.id || uid();
      a.ts = a.ts || new Date().toISOString();
      st.attempts.push(a);
    });
  },
  attemptsForSession(sessionId) {
    return load().attempts.filter((a) => a.sessionId === sessionId);
  },
  attemptsForSkill(skillId) {
    return load().attempts.filter((a) => a.skillId === skillId);
  },

  skills() { return load().skills.slice().sort((a, b) => (a.name || "").localeCompare(b.name || "")); },
  getSkill(id) { return load().skills.find((s) => s.id === id); },
  addSkill(skill) {
    return this.update((st) => {
      skill.id = skill.id || uid();
      skill.createdAt = skill.createdAt || new Date().toISOString();
      st.skills.push(skill);
    });
  },
  updateSkill(id, patch) {
    return this.update((st) => {
      const k = st.skills.find((s) => s.id === id);
      if (k) Object.assign(k, patch);
    });
  },
  deleteSkill(id) {
    return this.update((st) => {
      st.skills = st.skills.filter((s) => s.id !== id);
    });
  },

  tutorials() { return load().tutorials.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)); },
  getTutorial(id) { return load().tutorials.find((t) => t.id === id); },
  addTutorial(t) {
    return this.update((st) => {
      t.id = t.id || uid();
      t.createdAt = t.createdAt || new Date().toISOString();
      t.tags = Array.isArray(t.tags) ? t.tags : [];
      st.tutorials.push(t);
    });
  },
  updateTutorial(id, patch) {
    return this.update((st) => {
      const t = st.tutorials.find((x) => x.id === id);
      if (t) Object.assign(t, patch);
    });
  },
  deleteTutorial(id) {
    return this.update((st) => { st.tutorials = st.tutorials.filter((t) => t.id !== id); });
  },

  collections() { return load().collections; },
  addCollection(name) {
    return this.update((st) => {
      st.collections.push({ id: uid(), name, createdAt: new Date().toISOString() });
    });
  },
  deleteCollection(id) {
    return this.update((st) => {
      st.collections = st.collections.filter((c) => c.id !== id);
      st.tutorials.forEach((t) => { if (t.collectionId === id) t.collectionId = null; });
    });
  },

  plans() { return load().plans.slice().sort((a, b) => (a.date || "").localeCompare(b.date || "")); },
  getPlan(id) { return load().plans.find((p) => p.id === id); },
  addPlan(p) {
    return this.update((st) => {
      p.id = p.id || uid();
      p.createdAt = p.createdAt || new Date().toISOString();
      p.skillIds = p.skillIds || [];
      p.targetReps = p.targetReps || {};
      st.plans.push(p);
    });
  },
  updatePlan(id, patch) {
    return this.update((st) => {
      const p = st.plans.find((x) => x.id === id);
      if (p) Object.assign(p, patch);
    });
  },
  deletePlan(id) {
    return this.update((st) => { st.plans = st.plans.filter((p) => p.id !== id); });
  },

  journal() { return load().journal.slice().sort((a, b) => (b.date || "").localeCompare(a.date || "")); },
  getJournalEntry(id) { return load().journal.find((e) => e.id === id); },
  addJournalEntry(e) {
    return this.update((st) => {
      e.id = e.id || uid();
      e.createdAt = e.createdAt || new Date().toISOString();
      st.journal.push(e);
    });
  },
  updateJournalEntry(id, patch) {
    return this.update((st) => {
      const e = st.journal.find((x) => x.id === id);
      if (e) Object.assign(e, patch);
    });
  },
  deleteJournalEntry(id) {
    return this.update((st) => { st.journal = st.journal.filter((e) => e.id !== id); });
  },

  goals() { return load().goals; },
  addGoal(g) {
    return this.update((st) => {
      g.id = g.id || uid();
      g.createdAt = g.createdAt || new Date().toISOString();
      st.goals.push(g);
    });
  },
  updateGoal(id, patch) {
    return this.update((st) => {
      const g = st.goals.find((x) => x.id === id);
      if (g) Object.assign(g, patch);
    });
  },
  deleteGoal(id) {
    return this.update((st) => { st.goals = st.goals.filter((g) => g.id !== id); });
  },

  contactMessages() { return load().contactMessages || []; },
  addContactMessage(msg) {
    return this.update((st) => {
      if (!Array.isArray(st.contactMessages)) st.contactMessages = [];
      st.contactMessages.unshift({
        id: uid(),
        ...msg,
        createdAt: new Date().toISOString(),
      });
    });
  },

  settings() { return load().settings; },
  saveSettings(patch) { return this.update((st) => Object.assign(st.settings, patch)); },

  getCookieConsent() {
    try {
      const raw = localStorage.getItem(COOKIE_CONSENT_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
  setCookieConsent(level) {
    try {
      const payload = { level, savedAt: new Date().toISOString() };
      localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(payload));
      return payload;
    } catch {
      return null;
    }
  },
  clearCookieConsent() {
    try {
      localStorage.removeItem(COOKIE_CONSENT_KEY);
    } catch {}
  },

  captureUtm() {
    try {
      const params = new URLSearchParams(window.location.search);
      const keys = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];
      const captured = {};
      let found = false;
      keys.forEach((k) => {
        const val = params.get(k);
        if (val) {
          captured[k] = val;
          found = true;
        }
      });
      if (found) {
        const entry = {
          ...captured,
          page: window.location.pathname.split("/").pop() || "index.html",
          capturedAt: new Date().toISOString(),
        };
        const history = this.getUtmHistory();
        history.unshift(entry);
        localStorage.setItem(UTM_KEY, JSON.stringify(history.slice(0, 20)));
        return entry;
      }
    } catch {}
    return null;
  },
  getUtmHistory() {
    try {
      const raw = localStorage.getItem(UTM_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  },
  clearUtmHistory() {
    try {
      localStorage.removeItem(UTM_KEY);
    } catch {}
  },

  searchAll(query) {
    const q = (query || "").trim().toLowerCase();
    const s = load();
    const results = [];

    const pages = [
      { title: "Home Dashboard", subtitle: "Overview, weekly goal, and quick actions", href: "index.html", type: "Page" },
      { title: "Discover Drills", subtitle: "Curated technique guides and skating FAQ", href: "discover.html", type: "Page" },
      { title: "Video Library", subtitle: "Saved YouTube, TikTok, and Instagram tutorials", href: "learn.html", type: "Page" },
      { title: "My Skills", subtitle: "Tricks catalog, cues, and landing rates", href: "skills.html", type: "Page" },
      { title: "Practice Planner", subtitle: "Session schedules and target reps", href: "plan.html", type: "Page" },
      { title: "Live Skate Session", subtitle: "Real-time timer and attempt logger", href: "session.html", type: "Page" },
      { title: "My Timeline", subtitle: "Chronological sessions and journal milestones", href: "timeline.html", type: "Page" },
      { title: "Progress & Analytics", subtitle: "Volume charts, personal records, and accuracy", href: "progress.html", type: "Page" },
      { title: "Skater Profile", subtitle: "Identity, gear setup, and goals", href: "profile.html", type: "Page" },
      { title: "Settings & Journal", subtitle: "Theme, passcode, UTM links, cookies, backup, and FAQ", href: "settings.html", type: "Page" },
      { title: "Log In / Sign In", subtitle: "Sign in to your Skate Journal account", href: "login.html", type: "Page" },
      { title: "Create Account", subtitle: "Register a new skater profile", href: "signup.html", type: "Page" },
    ];

    pages.forEach((pg) => {
      if (!q || pg.title.toLowerCase().includes(q) || pg.subtitle.toLowerCase().includes(q)) {
        results.push(pg);
      }
    });

    if (!q) return results.slice(0, 8);

    (s.skills || []).forEach((sk) => {
      if ((sk.name || "").toLowerCase().includes(q) || (sk.category || "").toLowerCase().includes(q) || (sk.notes || "").toLowerCase().includes(q)) {
        results.push({
          title: sk.name,
          subtitle: `${sk.category || "Skill"} - ${sk.status || "practising"}`,
          href: "skills.html",
          type: "Skill"
        });
      }
    });

    (s.tutorials || []).forEach((t) => {
      if ((t.title || "").toLowerCase().includes(q) || (t.category || "").toLowerCase().includes(q) || (t.notes || "").toLowerCase().includes(q) || (t.tags || []).some((tg) => tg.toLowerCase().includes(q))) {
        results.push({
          title: t.title,
          subtitle: `${t.platform || "video"} - ${t.category || "General"}`,
          href: "learn.html",
          type: "Tutorial"
        });
      }
    });

    (s.plans || []).forEach((pl) => {
      if ((pl.name || "").toLowerCase().includes(q) || (pl.notes || "").toLowerCase().includes(q)) {
        results.push({
          title: pl.name,
          subtitle: `${pl.date || "Scheduled"} - ${pl.durationMin || 60}m`,
          href: "plan.html",
          type: "Plan"
        });
      }
    });

    (s.journal || []).forEach((je) => {
      if ((je.title || "").toLowerCase().includes(q) || (je.body || "").toLowerCase().includes(q)) {
        results.push({
          title: je.title,
          subtitle: `${je.kind || "Journal"} - ${je.date || ""}`,
          href: "timeline.html",
          type: "Journal"
        });
      }
    });

    (s.sessions || []).forEach((ses) => {
      if ((ses.discipline || "").toLowerCase().includes(q) || (ses.notes || "").toLowerCase().includes(q)) {
        results.push({
          title: `${ses.discipline || "Skate"} Session`,
          subtitle: `${ses.durationMin || 0}m - ${ses.notes ? ses.notes.slice(0, 60) : ""}`,
          href: "timeline.html",
          type: "Session"
        });
      }
    });

    return results.slice(0, 20);
  },

  activeSession() {
    try {
      const raw = localStorage.getItem(ACTIVE_SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
  saveActiveSession(session) {
    try {
      if (session) {
        localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(session));
      } else {
        localStorage.removeItem(ACTIVE_SESSION_KEY);
      }
    } catch (e) {
      console.warn("Failed to persist active session", e);
    }
  },
  clearActiveSession() {
    try {
      localStorage.removeItem(ACTIVE_SESSION_KEY);
    } catch (e) {}
  },

  accounts() {
    try {
      const raw = localStorage.getItem(ACCOUNTS_KEY);
      if (raw) return JSON.parse(raw);
      const demo = [
        {
          id: "acc-demo",
          name: "Clara Vance",
          email: "clara@skatearchive.app",
          passwordHash: btoa("skate123"),
          discipline: "Figure Skating",
          level: "Intermediate",
          createdAt: "2026-08-01T10:00:00.000Z"
        }
      ];
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(demo));
      return demo;
    } catch {
      return [];
    }
  },
  registerAccount({ name, email, password, discipline, level }) {
    const list = this.accounts();
    const normEmail = email.trim().toLowerCase();
    if (list.some((a) => (a.email || "").toLowerCase() === normEmail)) {
      return { ok: false, error: "An account with this email already exists." };
    }
    const account = {
      id: uid(),
      name: name.trim(),
      email: normEmail,
      passwordHash: btoa(unescape(encodeURIComponent(password))),
      discipline: discipline || "Figure Skating",
      level: level || "Beginner",
      createdAt: new Date().toISOString()
    };
    list.push(account);
    try {
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(list));
    } catch {}
    this.saveProfile({
      name: account.name,
      disciplines: [account.discipline],
      level: account.level,
    });
    const session = {
      userId: account.id,
      name: account.name,
      email: account.email,
      remember: true,
      signedInAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
    } catch {}
    return { ok: true, user: session };
  },
  loginAccount({ email, password, remember = true }) {
    const list = this.accounts();
    const normEmail = email.trim().toLowerCase();
    const match = list.find((a) => (a.email || "").toLowerCase() === normEmail);
    const hash = btoa(unescape(encodeURIComponent(password)));
    if (!match || match.passwordHash !== hash) {
      return { ok: false, error: "Invalid email or password." };
    }
    const session = {
      userId: match.id,
      name: match.name,
      email: match.email,
      remember: Boolean(remember),
      signedInAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
    } catch {}
    this.saveProfile({
      name: match.name,
      disciplines: match.discipline ? [match.discipline] : load().profile.disciplines,
      level: match.level || load().profile.level,
    });
    return { ok: true, user: session };
  },
  currentUser() {
    try {
      const raw = localStorage.getItem(AUTH_SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
  logoutAccount() {
    try {
      localStorage.removeItem(AUTH_SESSION_KEY);
    } catch {}
  },

  exportJSON() {
    return JSON.stringify(load(), null, 2);
  },
  importJSON(jsonString) {
    try {
      const data = JSON.parse(jsonString);
      if (typeof data !== "object" || !data || Array.isArray(data)) return false;
      const merged = { ...defaultState(), ...data };
      ["sessions", "attempts", "skills", "tutorials", "collections", "plans", "journal", "goals", "contactMessages"]
        .forEach((k) => { if (!Array.isArray(merged[k])) merged[k] = []; });
      merged.settings = { ...defaultState().settings, ...(data.settings || {}) };
      merged.profile = { ...defaultState().profile, ...(data.profile || {}) };
      cache = merged;
      save();
      return true;
    } catch (err) {
      return false;
    }
  }
};
