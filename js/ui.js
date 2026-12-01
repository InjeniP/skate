const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );

const fmtDuration = (min) => {
  if (!min || min <= 0) return "0m";
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  return h ? `${h}h ${m}m` : `${m}m`;
};

const fmtDate = (iso) => {
  if (!iso) return "-";
  const d = new Date(iso.length === 10 ? iso + "T12:00:00" : iso);
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
};

const fmtDateTime = (iso) => {
  if (!iso) return "-";
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" }) +
    " · " + d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
};

const timeAgo = (iso) => {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)}d ago`;
  return fmtDate(iso);
};

const initials = (name) =>
  (name || "?").trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

/* ---------- shared domain constants ---------- */
const DISCIPLINES = [
  "Figure Skating",
  "Roller / Quad",
  "Inline / Freestyle",
  "Skateboarding",
  "Aggressive Inline",
  "Speed Skating",
  "Artistic / Dance",
  "Freestyle Skating",
  "Recreational",
  "Other / Custom",
];

// Renders <option> tags for a discipline <select>. Preserves any
// legacy/custom value already stored so old data never disappears.
function disciplineOptions(selected) {
  const list = selected && !DISCIPLINES.includes(selected)
    ? [selected, ...DISCIPLINES]
    : DISCIPLINES;
  return list
    .map((d) => `<option value="${esc(d)}" ${d === selected ? "selected" : ""}>${esc(d)}</option>`)
    .join("");
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  Store.saveSettings({ theme });
  document.querySelectorAll(".theme-label").forEach((el) => {
    el.textContent = theme === "dark" ? "Light mode" : "Dark mode";
  });
}

function initTheme() {
  const saved = Store.settings().theme ||
    (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  applyTheme(saved);
}

function toast(msg) {
  const region = document.getElementById("toastRegion");
  if (!region) return;
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  region.appendChild(el);
  setTimeout(() => el.remove(), 2800);
}

function detectPlatform(url) {
  if (!url) return "other";
  const u = url.toLowerCase();
  if (u.includes("youtube.com") || u.includes("youtu.be")) return "youtube";
  if (u.includes("tiktok.com")) return "tiktok";
  if (u.includes("instagram.com")) return "instagram";
  if (u.includes("vimeo.com")) return "vimeo";
  return "other";
}

function getYouTubeEmbedUrl(url) {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    let id = "";
    if (parsed.hostname.includes("youtu.be")) {
      id = parsed.pathname.slice(1).split("?")[0];
    } else if (parsed.pathname.includes("/shorts/")) {
      id = parsed.pathname.split("/shorts/")[1].split("/")[0].split("?")[0];
    } else if (parsed.pathname.includes("/embed/")) {
      id = parsed.pathname.split("/embed/")[1].split("/")[0].split("?")[0];
    } else {
      id = parsed.searchParams.get("v") || "";
    }
    if (id && /^[a-zA-Z0-9_-]{6,15}$/.test(id)) {
      return `https://www.youtube-nocookie.com/embed/${id}`;
    }
  } catch (e) {}
  return null;
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    if (!file) return resolve("");
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Downscale images before storing — raw phone photos blow the ~5MB
// localStorage quota and would silently fail to persist.
function fileToResizedDataUrl(file, maxDim = 1400, quality = 0.82) {
  return new Promise((resolve, reject) => {
    if (!file) return resolve("");
    if (!file.type || !file.type.startsWith("image/")) {
      return reject(new Error("Not an image file"));
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        canvas.getContext("2d").drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = () => reject(new Error("Could not decode image"));
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function copyText(text, triggerBtn) {
  let ok = false;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      ok = true;
    }
  } catch {}
  if (!ok) {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      ok = document.execCommand("copy");
      ta.remove();
    } catch {}
  }

  if (ok) {
    toast("Copied to clipboard");
    if (triggerBtn) {
      const orig = triggerBtn.textContent;
      triggerBtn.classList.add("copied");
      triggerBtn.textContent = "Copied";
      setTimeout(() => {
        triggerBtn.classList.remove("copied");
        triggerBtn.textContent = orig;
      }, 1800);
    }
  } else {
    toast("Could not copy text");
  }
  return ok;
}

function wirePasswordToggles(root = document) {
  root.querySelectorAll("[data-toggle-password]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.dataset.togglePassword;
      const input = root.querySelector(`#${targetId}`) || document.getElementById(targetId);
      if (!input) return;
      const showing = input.type === "text";
      input.type = showing ? "password" : "text";
      btn.textContent = showing ? "Show" : "Hide";
      btn.setAttribute("aria-pressed", String(!showing));
      btn.setAttribute("aria-label", showing ? "Show password" : "Hide password");
    });
  });
}

function clearFormFeedback(container) {
  if (!container) return;
  container.querySelectorAll(".input-error, .input-success").forEach((el) => {
    el.classList.remove("input-error", "input-success");
    el.removeAttribute("aria-invalid");
  });
  container.querySelectorAll(".field-feedback, .form-banner").forEach((el) => el.remove());
}

function setFieldFeedback(inputEl, message, kind = "error") {
  if (!inputEl) return;
  inputEl.classList.remove("input-error", "input-success");
  inputEl.classList.add(kind === "success" ? "input-success" : "input-error");
  inputEl.setAttribute("aria-invalid", kind === "error" ? "true" : "false");
  const parent = inputEl.closest(".form-group") || inputEl.parentElement;
  if (!parent) return;
  parent.querySelectorAll(".field-feedback").forEach((el) => el.remove());
  const msgEl = document.createElement("span");
  msgEl.className = `field-feedback field-feedback--${kind}`;
  msgEl.textContent = message;
  parent.appendChild(msgEl);
}

function showFormBanner(formContainer, message, kind = "success") {
  if (!formContainer) return;
  formContainer.querySelectorAll(".form-banner").forEach((el) => el.remove());
  const banner = document.createElement("div");
  banner.className = `form-banner form-banner--${kind}`;
  banner.setAttribute("role", kind === "error" ? "alert" : "status");
  banner.textContent = message;
  formContainer.prepend(banner);
}

// Clear a field's error styling/message as soon as the user edits it.
function wireLiveFieldReset(container) {
  if (!container) return;
  container.addEventListener("input", (e) => {
    const el = e.target;
    if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement)) return;
    if (!el.classList.contains("input-error")) return;
    el.classList.remove("input-error");
    el.removeAttribute("aria-invalid");
    const parent = el.closest(".form-group") || el.parentElement;
    parent?.querySelectorAll(".field-feedback--error").forEach((n) => n.remove());
  });
  container.addEventListener("change", (e) => {
    const el = e.target;
    if (el instanceof HTMLSelectElement && el.classList.contains("input-error")) {
      el.classList.remove("input-error");
      el.removeAttribute("aria-invalid");
      const parent = el.closest(".form-group") || el.parentElement;
      parent?.querySelectorAll(".field-feedback--error").forEach((n) => n.remove());
    }
  });
}

function setButtonLoading(btn, loading, loadingLabel = "Saving...") {
  if (!btn) return;
  if (loading) {
    btn.dataset.origLabel = btn.innerHTML;
    btn.disabled = true;
    btn.classList.add("btn--loading");
    btn.innerHTML = `<span class="loader-spinner" aria-hidden="true"></span><span>${esc(loadingLabel)}</span>`;
  } else {
    btn.disabled = false;
    btn.classList.remove("btn--loading");
    if (btn.dataset.origLabel) {
      btn.innerHTML = btn.dataset.origLabel;
      delete btn.dataset.origLabel;
    }
  }
}

function renderLoadingSkeleton(container, lines = 3) {
  if (!container) return;
  container.innerHTML = `
    <div class="card">
      <div class="loader-wrap" style="padding:1rem 0;">
        <span class="loader-spinner" aria-hidden="true"></span>
        <span>Loading journal data...</span>
      </div>
      ${Array.from({ length: lines }, (_, i) => `<div class="skeleton-line" style="width:${95 - i * 15}%;"></div>`).join("")}
    </div>
  `;
}

function renderFaqSection(title, items) {
  return `
    <section class="card" style="margin-top:1.8rem;">
      <div class="section-title">
        <h2>${esc(title)}</h2>
        <span class="hand">Help &amp; answers</span>
      </div>
      <div class="faq-list">
        ${items.map((item, idx) => `
          <div class="faq-item" data-faq-item>
            <button class="faq-trigger" type="button" aria-expanded="false" aria-controls="faq-panel-${idx}">
              <span>${esc(item.q)}</span>
              <span class="faq-indicator" aria-hidden="true">+</span>
            </button>
            <div class="faq-panel" id="faq-panel-${idx}">
              ${esc(item.a)}
            </div>
          </div>
        `).join("")}
      </div>
    </section>
  `;
}

function wireFaqAccordions(root = document) {
  root.querySelectorAll("[data-faq-item]").forEach((item) => {
    const trigger = item.querySelector(".faq-trigger");
    if (!trigger) return;
    trigger.addEventListener("click", () => {
      const isOpen = item.classList.toggle("open");
      trigger.setAttribute("aria-expanded", String(isOpen));
    });
  });
}

let modalSeq = 0;

function showModal({ title, size = "", html, onMount, onConfirm, confirmText = "Save" }) {
  const wrap = document.createElement("div");
  wrap.className = "modal-backdrop";
  const titleId = `modalTitle-${++modalSeq}`;
  wrap.innerHTML = `
    <div class="modal card ${size ? `modal--${size}` : ""}" role="dialog" aria-modal="true" aria-labelledby="${titleId}">
      <div class="modal-header">
        <h3 id="${titleId}">${esc(title)}</h3>
        <button class="modal-close" data-close aria-label="Close dialog">&times;</button>
      </div>
      <div class="modal-body">${html}</div>
      <div class="modal-actions">
        <button class="btn btn--ghost" data-close>Cancel</button>
        <button class="btn btn--primary" data-confirm>${esc(confirmText)}</button>
      </div>
    </div>`;

  document.body.appendChild(wrap);

  const close = () => {
    wrap.remove();
    document.removeEventListener("keydown", onKeyDown);
    if (prevFocus && typeof prevFocus.focus === "function") prevFocus.focus();
  };

  const prevFocus = document.activeElement;

  const onKeyDown = (e) => {
    if (e.key === "Escape") {
      close();
      return;
    }
    // Enter submits from single-line fields (not textarea, checkbox,
    // file, or fields marked data-no-enter like per-skill rep inputs)
    if (e.key === "Enter" && e.target instanceof HTMLElement) {
      const el = e.target;
      const tag = el.tagName;
      const isTextField =
        (tag === "INPUT" && !["checkbox", "radio", "file", "hidden", "submit", "button"].includes(el.type)) ||
        tag === "SELECT";
      if (isTextField && !el.closest("[data-no-enter]")) {
        e.preventDefault();
        wrap.querySelector("[data-confirm]")?.click();
      }
    }
  };
  document.addEventListener("keydown", onKeyDown);

  wrap.addEventListener("click", (e) => {
    if (e.target === wrap || e.target.closest("[data-close]")) {
      close();
    } else if (e.target.closest("[data-confirm]")) {
      if (onConfirm) {
        const ok = onConfirm(wrap, close);
        if (ok !== false) close();
      } else {
        close();
      }
    }
  });

  wirePasswordToggles(wrap);
  wireLiveFieldReset(wrap);
  if (onMount) onMount(wrap, close);

  const firstField = wrap.querySelector(
    ".modal-body input:not([type=hidden]):not([type=file]):not([type=checkbox]):not([type=radio]):not([type=submit]):not([type=button]), .modal-body select, .modal-body textarea"
  );
  if (firstField && !firstField.closest("[data-no-autofocus]")) {
    setTimeout(() => firstField.focus(), 30);
  }

  return { wrap, close };
}

function confirmDialog({ title, body, confirmLabel = "Delete", danger = true }) {
  return new Promise((resolve) => {
    const prevFocus = document.activeElement;
    const wrap = document.createElement("div");
    wrap.className = "modal-backdrop";
    wrap.innerHTML = `
      <div class="modal card" role="alertdialog" aria-modal="true" aria-labelledby="cfTitle">
        <h3 id="cfTitle">${esc(title)}</h3>
        <p class="muted">${esc(body)}</p>
        <div class="modal-actions">
          <button class="btn btn--ghost" data-act="cancel">Cancel</button>
          <button class="btn ${danger ? "btn--accent" : "btn--primary"}" data-act="ok">${esc(confirmLabel)}</button>
        </div>
      </div>`;
    document.body.appendChild(wrap);
    const onKey = (e) => {
      if (e.key === "Escape") close(false);
    };
    const close = (val) => {
      document.removeEventListener("keydown", onKey);
      wrap.remove();
      if (prevFocus && typeof prevFocus.focus === "function") prevFocus.focus();
      resolve(val);
    };
    document.addEventListener("keydown", onKey);
    wrap.addEventListener("click", (e) => {
      if (e.target === wrap) return close(false);
      const act = e.target.closest("[data-act]")?.dataset.act;
      if (act === "ok") close(true);
      if (act === "cancel") close(false);
    });
    wrap.querySelector("[data-act=ok]").focus();
  });
}

function openSiteSearch() {
  const existing = document.getElementById("siteSearchModal");
  if (existing) {
    existing.querySelector("input")?.focus();
    return;
  }

  const wrap = document.createElement("div");
  wrap.className = "modal-backdrop";
  wrap.id = "siteSearchModal";
  wrap.innerHTML = `
    <div class="modal card modal--lg" role="dialog" aria-modal="true" aria-label="Site search">
      <div class="modal-header">
        <h3>Search Skate Journal</h3>
        <button class="modal-close" data-close aria-label="Close search">&times;</button>
      </div>
      <div class="modal-body">
        <div class="search-box" style="max-width:none;">
          <input type="text" id="globalSearchInput" placeholder="Search pages, skills, tutorials, plans, sessions, journal..." autocomplete="off" />
        </div>
        <div class="search-results" id="globalSearchResults"></div>
      </div>
    </div>
  `;

  document.body.appendChild(wrap);

  const input = wrap.querySelector("#globalSearchInput");
  const resultsEl = wrap.querySelector("#globalSearchResults");

  const renderResults = (query) => {
    const hits = Store.searchAll(query);
    if (!hits.length) {
      resultsEl.innerHTML = `<div class="empty" style="padding:1.4rem;"><p style="margin:0;">No matches found for "${esc(query)}".</p></div>`;
      return;
    }
    resultsEl.innerHTML = hits.map((item) => `
      <a class="search-result-item" href="${esc(item.href)}">
        <div>
          <span class="search-result-title">${esc(item.title)}</span>
          <span class="search-result-sub">${esc(item.subtitle)}</span>
        </div>
        <span class="chip chip--accent">${esc(item.type)}</span>
      </a>
    `).join("");
  };

  const close = () => {
    wrap.remove();
    document.removeEventListener("keydown", onKey);
  };
  const onKey = (e) => {
    if (e.key === "Escape") close();
  };
  document.addEventListener("keydown", onKey);

  wrap.addEventListener("click", (e) => {
    if (e.target === wrap || e.target.closest("[data-close]")) close();
  });

  input.addEventListener("input", () => renderResults(input.value));
  renderResults("");
  setTimeout(() => input.focus(), 20);
}

function initCookieBanner() {
  if (Store.getCookieConsent()) return;
  if (document.getElementById("cookieBanner")) return;

  const banner = document.createElement("aside");
  banner.className = "cookie-banner";
  banner.id = "cookieBanner";
  banner.setAttribute("aria-label", "Cookie consent");
  banner.innerHTML = `
    <p class="cookie-banner-text">
      <strong>Privacy &amp; Storage:</strong> Skate Journal uses local browser storage to keep your theme, active session recovery, and optional UTM tracking preferences.
    </p>
    <div class="cookie-banner-actions">
      <button class="btn btn--ghost btn--sm" id="cookieEssentialBtn">Essential Only</button>
      <button class="btn btn--primary btn--sm" id="cookieAcceptBtn">Accept All</button>
    </div>
  `;

  document.body.appendChild(banner);

  const dismiss = (choice) => {
    Store.setCookieConsent(choice);
    banner.remove();
    toast(choice === "all" ? "Preferences saved." : "Essential storage enabled.");
  };

  banner.querySelector("#cookieEssentialBtn")?.addEventListener("click", () => dismiss("essential"));
  banner.querySelector("#cookieAcceptBtn")?.addEventListener("click", () => dismiss("all"));
}

function openContactModal() {
  const p = Store.profile();
  const html = `
    <form id="contactForm" novalidate>
      <div id="contactBannerSlot"></div>
      <div class="form-row">
        <div class="form-group">
          <label for="ctName">Your Name *</label>
          <input type="text" id="ctName" value="${esc(p.name || "")}" placeholder="Skater name" required />
        </div>
        <div class="form-group">
          <label for="ctEmail">Email Address *</label>
          <input type="email" id="ctEmail" placeholder="you@example.com" required />
        </div>
      </div>
      <div class="form-group">
        <label for="ctTopic">Topic</label>
        <select id="ctTopic">
          <option value="Feature Idea">Feature Idea</option>
          <option value="Bug Report">Bug Report</option>
          <option value="Coaching Question">Coaching / Training Question</option>
          <option value="General">General Feedback</option>
        </select>
      </div>
      <div class="form-group">
        <label for="ctMessage">Message *</label>
        <textarea id="ctMessage" placeholder="Tell us what is working well or what you need help with..."></textarea>
      </div>
    </form>
  `;

  showModal({
    title: "Contact Skate Journal",
    size: "lg",
    html,
    confirmText: "Send Message",
    onConfirm: (modalWrap, close) => {
      const form = modalWrap.querySelector("#contactForm");
      const nameEl = modalWrap.querySelector("#ctName");
      const emailEl = modalWrap.querySelector("#ctEmail");
      const topicEl = modalWrap.querySelector("#ctTopic");
      const msgEl = modalWrap.querySelector("#ctMessage");
      const confirmBtn = modalWrap.querySelector("[data-confirm]");

      clearFormFeedback(form);

      let valid = true;
      const nameVal = nameEl.value.trim();
      const emailVal = emailEl.value.trim();
      const msgVal = msgEl.value.trim();

      if (nameVal.length < 2) {
        setFieldFeedback(nameEl, "Please enter your name (at least 2 characters).", "error");
        valid = false;
      } else {
        setFieldFeedback(nameEl, "Looks good.", "success");
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
        setFieldFeedback(emailEl, "Please enter a valid email address.", "error");
        valid = false;
      } else {
        setFieldFeedback(emailEl, "Valid email.", "success");
      }

      if (msgVal.length < 10) {
        setFieldFeedback(msgEl, "Please write at least 10 characters.", "error");
        valid = false;
      } else {
        setFieldFeedback(msgEl, "Message ready.", "success");
      }

      if (!valid) {
        showFormBanner(form, "Please fix the highlighted fields before sending.", "error");
        return false;
      }

      setButtonLoading(confirmBtn, true, "Sending...");
      setTimeout(() => {
        Store.addContactMessage({
          name: nameVal,
          email: emailVal,
          topic: topicEl.value,
          message: msgVal,
        });
        setButtonLoading(confirmBtn, false);
        showFormBanner(form, "Message saved to your journal inbox. Thank you for reaching out.", "success");
        toast("Contact message sent");
        confirmBtn.style.display = "none";
        setTimeout(() => close(), 1200);
      }, 450);

      return false;
    }
  });
}

function initFloatingContact() {
  if (document.getElementById("fabContact")) return;
  const btn = document.createElement("button");
  btn.className = "fab-contact";
  btn.id = "fabContact";
  btn.type = "button";
  btn.setAttribute("aria-label", "Open contact and support form");
  btn.textContent = "Contact";
  btn.addEventListener("click", openContactModal);
  document.body.appendChild(btn);
}

const NAV_ITEMS = [
  { file: "index.html", key: "home", label: "Home" },
  { file: "discover.html", key: "discover", label: "Discover" },
  { file: "learn.html", key: "learn", label: "Video Library" },
  { file: "skills.html", key: "skills", label: "My Skills" },
  { file: "plan.html", key: "plan", label: "Practice Planner" },
  { file: "session.html", key: "session", label: "Skate Session" },
  { file: "timeline.html", key: "timeline", label: "My Timeline" },
  { file: "progress.html", key: "progress", label: "Progress" },
  { file: "profile.html", key: "profile", label: "Profile" },
  { file: "settings.html", key: "settings", label: "Settings" },
];

function renderNavigation(activeKey) {
  const sideNav = document.getElementById("sideNav");
  if (!sideNav) return;

  const sidebar = document.getElementById("sidebar");
  if (sidebar && !document.getElementById("sidebarSearchBtn")) {
    const searchBtn = document.createElement("button");
    searchBtn.type = "button";
    searchBtn.id = "sidebarSearchBtn";
    searchBtn.className = "sidebar-search-btn";
    searchBtn.innerHTML = `<span>Search journal...</span><span class="search-kbd">Ctrl+K</span>`;
    searchBtn.addEventListener("click", openSiteSearch);
    sideNav.parentElement.insertBefore(searchBtn, sideNav);
  }

  sideNav.innerHTML = NAV_ITEMS.map((item) => `
    <a class="nav-link ${item.key === activeKey ? "active" : ""}" href="${item.file}" ${item.key === activeKey ? 'aria-current="page"' : ""}>
      ${esc(item.label)}
    </a>
  `).join("");

  const foot = sidebar?.querySelector(".sidebar-foot");
  if (foot && !document.getElementById("sidebarAuthBox")) {
    const authBox = document.createElement("div");
    authBox.className = "sidebar-auth";
    authBox.id = "sidebarAuthBox";
    const user = Store.currentUser();
    if (user) {
      authBox.innerHTML = `
        <div class="sidebar-auth-user">
          <span>Signed in: ${esc(user.name)}</span>
        </div>
        <div class="sidebar-auth-links">
          <a class="btn btn--ghost btn--sm" href="profile.html">Account</a>
          <button type="button" class="btn btn--ghost btn--sm" id="sidebarLogoutBtn" style="color:var(--rose);">Log Out</button>
        </div>
      `;
    } else {
      authBox.innerHTML = `
        <div class="sidebar-auth-links">
          <a class="btn btn--sm btn--primary" href="login.html">Log In</a>
          <a class="btn btn--sm" href="signup.html">Sign Up</a>
        </div>
      `;
    }
    foot.appendChild(authBox);
    authBox.querySelector("#sidebarLogoutBtn")?.addEventListener("click", async () => {
      const ok = await confirmDialog({
        title: "Sign out of Skate Journal?",
        body: "Your local skating journal stays saved on this device.",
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
}

function renderStickyHeader(activeKey) {
  const main = document.getElementById("main");
  if (!main || document.getElementById("stickyHeader")) return;
  const activeNav = NAV_ITEMS.find((n) => n.key === activeKey);
  const user = Store.currentUser();
  const header = document.createElement("div");
  header.className = "sticky-header";
  header.id = "stickyHeader";
  header.innerHTML = `
    <span class="sticky-header-title">${esc(activeNav ? activeNav.label : "Skate Journal")}</span>
    <div class="sticky-header-actions">
      <button type="button" class="btn btn--ghost btn--sm" id="stickySearchBtn">Search (Ctrl+K)</button>
      <button type="button" class="btn btn--ghost btn--sm" id="stickyPrintBtn">Print</button>
      ${user ? `<a class="btn btn--ghost btn--sm" href="profile.html">${esc(user.name)}</a>` : `<a class="btn btn--ghost btn--sm" href="login.html">Log In</a>`}
      ${activeKey !== "session" ? `<a class="btn btn--primary btn--sm" href="session.html">Start Session</a>` : ""}
    </div>
  `;
  main.parentElement.insertBefore(header, main);
  header.querySelector("#stickySearchBtn")?.addEventListener("click", openSiteSearch);
  header.querySelector("#stickyPrintBtn")?.addEventListener("click", () => window.print());
}

function enhanceFooter() {
  const footer = document.querySelector(".footer");
  if (!footer) return;
  const lastSaved = Store.lastUpdated();
  footer.innerHTML = `
    <span>Skate Journal — A personal skating journal. Your data lives in this browser.</span>
    <span>Last updated: <strong>${fmtDate(Store.SITE_LAST_UPDATED)}</strong> · Journal saved ${fmtDateTime(lastSaved)}</span>
  `;
}

function enhanceTopbar() {
  const topbar = document.querySelector(".topbar");
  const themeBtn = document.getElementById("themeToggleTop");
  if (topbar && themeBtn && !document.getElementById("mobileSearchBtn")) {
    const wrap = document.createElement("div");
    wrap.className = "topbar-actions";
    const searchBtn = document.createElement("button");
    searchBtn.type = "button";
    searchBtn.id = "mobileSearchBtn";
    searchBtn.className = "icon-btn icon-btn--search";
    searchBtn.setAttribute("aria-label", "Search journal");
    searchBtn.title = "Search (Ctrl+K)";
    searchBtn.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`;
    searchBtn.addEventListener("click", openSiteSearch);
    themeBtn.parentNode.insertBefore(wrap, themeBtn);
    wrap.appendChild(searchBtn);
    wrap.appendChild(themeBtn);
  }
}

function initChrome(activeKey = "") {
  Store.captureUtm();
  initTheme();

  if (activeKey) {
    renderNavigation(activeKey);
    renderStickyHeader(activeKey);
  }
  enhanceTopbar();
  enhanceFooter();
  initFloatingContact();
  initCookieBanner();

  const mainEl = document.getElementById("main");
  if (mainEl) mainEl.classList.add("view-enter");

  document.getElementById("themeToggle")?.addEventListener("click", () => {
    applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
  });
  document.getElementById("themeToggleTop")?.addEventListener("click", () => {
    applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
  });

  document.querySelector(".skip-link")?.addEventListener("click", () => {
    const main = document.getElementById("main");
    if (main) main.focus();
  });

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openSiteSearch();
    }
  });

  const sidebar = document.getElementById("sidebar");
  const scrim = document.getElementById("scrim");
  const menuBtn = document.getElementById("menuBtn");
  if (menuBtn && sidebar && scrim) {
    const setOpen = (open) => {
      sidebar.classList.toggle("open", open);
      scrim.hidden = !open;
      scrim.classList.toggle("show", open);
      menuBtn.setAttribute("aria-expanded", String(open));
      if (!open) menuBtn.focus();
    };
    menuBtn.addEventListener("click", () => setOpen(!sidebar.classList.contains("open")));
    scrim.addEventListener("click", () => setOpen(false));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && sidebar.classList.contains("open")) {
        setOpen(false);
      }
    });
    sidebar.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => {
      if (sidebar.classList.contains("open")) setOpen(false);
    }));
  }

  const bar = document.getElementById("scrollProgress");
  const toTop = document.getElementById("toTop");
  if (bar && toTop) {
    const onScroll = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
      toTop.hidden = h.scrollTop < 240;
      toTop.classList.toggle("show", h.scrollTop >= 240);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }
}
