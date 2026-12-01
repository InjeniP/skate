initChrome("settings");

function initSettings() {
  const main = document.getElementById("main");
  if (!main) return;

  function render() {
    const currentTheme = document.documentElement.dataset.theme || "light";
    const s = Store.get();
    const utmHistory = Store.getUtmHistory();
    const cookieConsent = Store.getCookieConsent();
    const messages = Store.contactMessages();

    const faqItems = [
      {
        q: "How does the Journal Passcode lock work?",
        a: "Setting a journal passcode saves an encoded value in your browser settings so you can verify your passcode before resetting or clearing sensitive entries."
      },
      {
        q: "How does UTM tracking work on Skate Journal?",
        a: "Whenever you open Skate Journal with parameters like ?utm_source=instagram&utm_campaign=winter_skate, those parameters are stored locally in your browser so you can track where your training links came from."
      },
      {
        q: "How can I change my cookie and storage preferences?",
        a: "Use the Cookie Preferences card on this page to reset your choice and reopen the consent banner at any time."
      }
    ];

    main.innerHTML = `
      <div class="page-head">
        <span class="kicker">Configuration</span>
        <h1>Settings &amp; Journal Management</h1>
        <p class="sub">Control your local journal data, theme, security passcode, UTM attribution, and export your personal skating history.</p>
      </div>

      <div class="dash-grid">
        <div class="dash-col-7">
          <section class="card card--paper">
            <div class="section-title">
              <h2>Appearance &amp; Metadata</h2>
              <span class="hand">Updated ${fmtDate(Store.SITE_LAST_UPDATED)}</span>
            </div>
            <p class="faint" style="margin-bottom:1rem;">Toggle between the soft Strawberry &amp; Paper light palette and high-contrast night mode.</p>
            <div style="display:flex; flex-wrap:wrap; gap:.8rem; align-items:center;">
              <button class="btn btn--primary" id="settingsThemeToggle">
                ${currentTheme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
              </button>
              <button class="btn btn--ghost" id="printPageBtn">Print Current View</button>
            </div>
            <p class="faint" style="margin-top:1rem; margin-bottom:0;">
              Site last updated: <strong>${fmtDate(Store.SITE_LAST_UPDATED)}</strong> · Journal last saved: <strong>${fmtDateTime(Store.lastUpdated())}</strong>
            </p>
          </section>

          <section class="card" style="margin-top:1.4rem;">
            <div class="section-title">
              <h2>Journal Passcode &amp; Security</h2>
              <span class="chip ${s.settings.hasPasscode ? "chip--accent" : ""}">${s.settings.hasPasscode ? "Passcode Active" : "Not Set"}</span>
            </div>
            <p class="faint" style="margin-bottom:1rem;">Protect journal resets with a local passcode (minimum 6 characters).</p>

            <form id="passcodeForm" novalidate>
              <div class="form-row">
                <div class="form-group">
                  <label for="secPasscode">New Passcode *</label>
                  <div class="password-wrap">
                    <input type="password" id="secPasscode" placeholder="Enter at least 6 characters" autocomplete="new-password" />
                    <button type="button" class="password-toggle-btn" data-toggle-password="secPasscode" aria-pressed="false" aria-label="Show password">Show</button>
                  </div>
                </div>
                <div class="form-group">
                  <label for="secPasscodeConfirm">Confirm Passcode *</label>
                  <div class="password-wrap">
                    <input type="password" id="secPasscodeConfirm" placeholder="Repeat passcode" autocomplete="new-password" />
                    <button type="button" class="password-toggle-btn" data-toggle-password="secPasscodeConfirm" aria-pressed="false" aria-label="Show password">Show</button>
                  </div>
                </div>
              </div>
              <div class="form-group">
                <label for="secHint">Passcode Hint (Optional)</label>
                <input type="text" id="secHint" value="${esc(s.settings.passcodeHint || "")}" placeholder="e.g. Favorite jump + rink number" />
              </div>
              <div style="display:flex; gap:.6rem; flex-wrap:wrap;">
                <button type="submit" class="btn btn--primary btn--sm" id="savePasscodeBtn">Save Passcode</button>
                ${s.settings.hasPasscode ? `<button type="button" class="btn btn--ghost btn--sm" id="clearPasscodeBtn" style="color:var(--rose);">Remove Passcode</button>` : ""}
              </div>
            </form>
          </section>

          <section class="card" style="margin-top:1.4rem;">
            <div class="section-title">
              <h2>Backup &amp; Data Portability</h2>
              <span class="hand">JSON Data</span>
            </div>
            <p class="faint" style="margin-bottom:1rem;">Your entire skating journal lives securely in this browser's local database. Download or copy a JSON backup anytime.</p>
            <div style="display:flex; flex-wrap:wrap; gap:.8rem; align-items:center;">
              <button class="btn btn--primary" id="exportDataBtn">Export Journal (JSON)</button>
              <button class="copy-btn" type="button" id="copyJsonBtn">Copy JSON</button>
              <label class="btn btn--ghost" style="cursor:pointer; margin:0;">
                Import Journal (JSON)
                <input type="file" id="importDataInput" accept=".json" style="display:none;" />
              </label>
            </div>
          </section>
        </div>

        <div class="dash-col-5">
          <section class="card card--paper">
            <div class="section-title">
              <h2>UTM Tracking &amp; Link Builder</h2>
              <span class="chip">${utmHistory.length} captured</span>
            </div>
            <p class="faint" style="margin-bottom:1rem;">Generate shareable links with UTM parameters or inspect incoming attribution stored locally.</p>

            <form id="utmForm" novalidate>
              <div class="form-group">
                <label for="utmSource">utm_source *</label>
                <input type="text" id="utmSource" placeholder="e.g. instagram, tiktok, coach" value="instagram" />
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label for="utmMedium">utm_medium *</label>
                  <input type="text" id="utmMedium" placeholder="e.g. bio, reel, social" value="social" />
                </div>
                <div class="form-group">
                  <label for="utmCampaign">utm_campaign *</label>
                  <input type="text" id="utmCampaign" placeholder="e.g. winter_prep" value="skate_journal" />
                </div>
              </div>
              <div style="display:flex; gap:.5rem; flex-wrap:wrap; align-items:center; margin-bottom:.8rem;">
                <button type="submit" class="btn btn--primary btn--sm">Build UTM Link</button>
                <button type="button" class="copy-btn" id="copyUtmBtn">Copy Link</button>
              </div>
              <input type="text" id="utmOutput" readonly value="${esc(buildUtmUrl("instagram", "social", "skate_journal"))}" aria-label="Generated UTM URL" />
            </form>

            <div style="margin-top:1rem; padding-top:.8rem; border-top:1px dashed var(--border);">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:.4rem;">
                <strong style="font-size:.82rem; text-transform:uppercase; color:var(--text-soft);">Recent Captured UTMs</strong>
                ${utmHistory.length ? `<button type="button" class="btn btn--ghost btn--sm" id="clearUtmBtn">Clear</button>` : ""}
              </div>
              ${utmHistory.length ? utmHistory.slice(0, 3).map((u) => `
                <div class="skill-row" style="font-size:.82rem;">
                  <span class="skill-dot"></span>
                  <span>${esc(u.utm_source || "-")} / ${esc(u.utm_medium || "-")} / ${esc(u.utm_campaign || "-")}</span>
                  <span class="skill-meta">${fmtDate(u.capturedAt)}</span>
                </div>
              `).join("") : `<p class="faint" style="margin:0;">Direct visit — no UTM parameters detected yet. Open any page with ?utm_source=... to capture.</p>`}
            </div>
          </section>

          <section class="card" style="margin-top:1.4rem;">
            <div class="section-title">
              <h2>Cookie &amp; Storage Preferences</h2>
            </div>
            <p class="faint" style="margin-bottom:1rem;">
              Current status: <strong>${cookieConsent ? esc(cookieConsent.level === "all" ? "Accepted All" : "Essential Only") : "Pending decision"}</strong>
            </p>
            <button class="btn btn--ghost btn--sm" id="reopenCookieBtn">Reopen Cookie Banner</button>
          </section>

          <section class="card" style="margin-top:1.4rem;">
            <div class="section-title">
              <h2>Journal Sample Data</h2>
            </div>
            <p class="faint" style="margin-bottom:1rem;">
              Repopulate realistic skating records or reset your local browser storage to a blank slate.
            </p>
            <div style="display:flex; flex-direction:column; gap:.6rem;">
              <button class="btn btn--ghost" id="reloadSampleBtn" style="justify-content:flex-start;">
                Reload Sample Skater Data
              </button>
              <button class="btn btn--ghost" id="resetBlankBtn" style="justify-content:flex-start; color:var(--rose);">
                Clear to Blank Slate
              </button>
            </div>
            ${messages.length ? `<p class="faint" style="margin-top:.8rem; margin-bottom:0;">Contact inbox: ${messages.length} saved message(s).</p>` : ""}
          </section>
        </div>
      </div>

      ${renderFaqSection("Journal & Privacy FAQ", faqItems)}
    `;

    wirePasswordToggles(main);
    wireLiveFieldReset(main);
    wireFaqAccordions(main);

    document.getElementById("settingsThemeToggle")?.addEventListener("click", () => {
      applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
      render();
    });

    document.getElementById("printPageBtn")?.addEventListener("click", () => window.print());

    const passcodeForm = document.getElementById("passcodeForm");
    passcodeForm?.addEventListener("submit", (e) => {
      e.preventDefault();
      const p1 = document.getElementById("secPasscode");
      const p2 = document.getElementById("secPasscodeConfirm");
      const hintEl = document.getElementById("secHint");
      const submitBtn = document.getElementById("savePasscodeBtn");

      clearFormFeedback(passcodeForm);

      let valid = true;
      if (p1.value.length < 6) {
        setFieldFeedback(p1, "Passcode must be at least 6 characters.", "error");
        valid = false;
      } else {
        setFieldFeedback(p1, "Strong length.", "success");
      }

      if (p2.value !== p1.value || !p2.value) {
        setFieldFeedback(p2, "Passcodes do not match.", "error");
        valid = false;
      } else {
        setFieldFeedback(p2, "Passcodes match.", "success");
      }

      if (!valid) {
        showFormBanner(passcodeForm, "Please fix the passcode errors below.", "error");
        return;
      }

      setButtonLoading(submitBtn, true, "Saving...");
      setTimeout(() => {
        const encoded = btoa(unescape(encodeURIComponent(p1.value)));
        Store.saveSettings({
          hasPasscode: true,
          passcodeHash: encoded,
          passcodeHint: hintEl.value.trim(),
        });
        setButtonLoading(submitBtn, false);
        p1.value = "";
        p2.value = "";
        showFormBanner(passcodeForm, "Journal passcode saved successfully.", "success");
        toast("Passcode updated.");
      }, 280);
    });

    document.getElementById("clearPasscodeBtn")?.addEventListener("click", async () => {
      const ok = await confirmDialog({
        title: "Remove journal passcode?",
        body: "This removes your local journal passcode requirement.",
        confirmLabel: "Remove Passcode",
        danger: true
      });
      if (ok) {
        Store.saveSettings({ hasPasscode: false, passcodeHash: "", passcodeHint: "" });
        toast("Passcode removed.");
        render();
      }
    });

    const utmForm = document.getElementById("utmForm");
    utmForm?.addEventListener("submit", (e) => {
      e.preventDefault();
      const srcEl = document.getElementById("utmSource");
      const medEl = document.getElementById("utmMedium");
      const campEl = document.getElementById("utmCampaign");
      const outEl = document.getElementById("utmOutput");

      clearFormFeedback(utmForm);
      let valid = true;

      [
        [srcEl, "Source"],
        [medEl, "Medium"],
        [campEl, "Campaign"]
      ].forEach(([el, label]) => {
        if (!el.value.trim()) {
          setFieldFeedback(el, `${label} is required.`, "error");
          valid = false;
        } else {
          setFieldFeedback(el, "Valid.", "success");
        }
      });

      if (!valid) {
        showFormBanner(utmForm, "Fill in all UTM fields to generate a link.", "error");
        return;
      }

      outEl.value = buildUtmUrl(srcEl.value.trim(), medEl.value.trim(), campEl.value.trim());
      showFormBanner(utmForm, "UTM link generated. Use Copy Link to share.", "success");
    });

    document.getElementById("copyUtmBtn")?.addEventListener("click", (e) => {
      const outEl = document.getElementById("utmOutput");
      if (outEl) copyText(outEl.value, e.currentTarget);
    });

    document.getElementById("clearUtmBtn")?.addEventListener("click", () => {
      Store.clearUtmHistory();
      toast("UTM history cleared.");
      render();
    });

    document.getElementById("reopenCookieBtn")?.addEventListener("click", () => {
      Store.clearCookieConsent();
      initCookieBanner();
      render();
    });

    document.getElementById("copyJsonBtn")?.addEventListener("click", (e) => {
      copyText(Store.exportJSON(), e.currentTarget);
    });

    document.getElementById("exportDataBtn")?.addEventListener("click", () => {
      const jsonStr = Store.exportJSON();
      const blob = new Blob([jsonStr], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `skate-journal-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast("Journal backup downloaded.");
    });

    document.getElementById("importDataInput")?.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (evt) => {
        const ok = Store.importJSON(evt.target.result);
        if (ok) {
          toast("Journal imported successfully.");
          window.location.href = "index.html";
        } else {
          toast("Invalid JSON backup file.");
        }
      };
      reader.readAsText(file);
    });

    document.getElementById("reloadSampleBtn")?.addEventListener("click", async () => {
      const ok = await confirmDialog({
        title: "Reload sample journal data?",
        body: "This will repopulate your catalog with realistic figure skating & roller progression records.",
        confirmLabel: "Load Sample Data",
        danger: false
      });
      if (ok) {
        Store.loadSample();
        toast("Sample journal loaded.");
        window.location.href = "index.html";
      }
    });

    document.getElementById("resetBlankBtn")?.addEventListener("click", async () => {
      const ok = await confirmDialog({
        title: "Clear all records to blank?",
        body: "This will erase all saved tutorials, sessions, attempts, plans and skills from local storage.",
        confirmLabel: "Clear Everything",
        danger: true
      });
      if (ok) {
        Store.reset();
        toast("Journal cleared to blank slate.");
        window.location.href = "index.html";
      }
    });
  }

  render();
}

function buildUtmUrl(source, medium, campaign) {
  const base = window.location.origin && window.location.origin !== "null"
    ? `${window.location.origin}${window.location.pathname.replace(/[^/]+$/, "index.html")}`
    : "index.html";
  const params = new URLSearchParams({
    utm_source: source,
    utm_medium: medium,
    utm_campaign: campaign,
  });
  return `${base}?${params.toString()}`;
}

initSettings();
