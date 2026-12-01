initChrome("");
wirePasswordToggles(document);
wireLiveFieldReset(document);

function initAuthPage() {
  const mode = document.body.dataset.authMode || "login";
  const currentUser = Store.currentUser();

  if (currentUser) {
    const header = document.querySelector(".auth-header");
    if (header) {
      const notice = document.createElement("div");
      notice.className = "form-banner form-banner--success";
      notice.style.display = "flex";
      notice.style.justifyContent = "space-between";
      notice.style.alignItems = "center";
      notice.style.flexWrap = "wrap";
      notice.style.gap = ".5rem";
      notice.innerHTML = `
        <span>Signed in as <strong>${esc(currentUser.name)}</strong></span>
        <div style="display:flex; gap:.4rem;">
          <a class="btn btn--sm btn--primary" href="index.html">Open Dashboard</a>
          <button type="button" class="btn btn--sm btn--ghost" id="authPageLogoutBtn">Sign out</button>
        </div>
      `;
      header.parentElement.insertBefore(notice, header);
      notice.querySelector("#authPageLogoutBtn")?.addEventListener("click", () => {
        Store.logoutAccount();
        toast("Signed out.");
        window.location.reload();
      });
    }
  }

  if (mode === "login") {
    initLoginForm();
  } else if (mode === "signup") {
    initSignupForm();
  }
}

function initLoginForm() {
  const form = document.getElementById("loginForm");
  const emailEl = document.getElementById("loginEmail");
  const passEl = document.getElementById("loginPassword");
  const rememberEl = document.getElementById("loginRemember");
  const submitBtn = document.getElementById("loginSubmitBtn");
  const fillDemoBtn = document.getElementById("fillDemoBtn");
  const forgotBtn = document.getElementById("forgotHintBtn");

  fillDemoBtn?.addEventListener("click", () => {
    clearFormFeedback(form);
    emailEl.value = "clara@skatearchive.app";
    passEl.value = "skate123";
    setFieldFeedback(emailEl, "Demo email filled.", "success");
    setFieldFeedback(passEl, "Demo password filled.", "success");
    toast("Demo credentials filled.");
  });

  forgotBtn?.addEventListener("click", () => {
    showModal({
      title: "Password Recovery",
      html: `
        <p style="font-size:.92rem; color:var(--text-soft);">
          Accounts created in Skate Journal are stored locally in this browser.
          You can sign in with the demo account (<strong>clara@skatearchive.app</strong> / <strong>skate123</strong>) or create a fresh account on the Create Account tab.
        </p>
      `,
      confirmText: "Go to Create Account",
      onConfirm: () => {
        window.location.href = "signup.html";
        return true;
      }
    });
  });

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    clearFormFeedback(form);

    let valid = true;
    const email = emailEl.value.trim();
    const password = passEl.value;

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFieldFeedback(emailEl, "Please enter a valid email address.", "error");
      valid = false;
    } else {
      setFieldFeedback(emailEl, "Valid email format.", "success");
    }

    if (!password || password.length < 4) {
      setFieldFeedback(passEl, "Please enter your password.", "error");
      valid = false;
    } else {
      setFieldFeedback(passEl, "Password entered.", "success");
    }

    if (!valid) {
      showFormBanner(form, "Please fix the highlighted fields before signing in.", "error");
      return;
    }

    setButtonLoading(submitBtn, true, "Signing in...");
    setTimeout(() => {
      const res = Store.loginAccount({
        email,
        password,
        remember: rememberEl ? rememberEl.checked : true
      });
      setButtonLoading(submitBtn, false);

      if (!res.ok) {
        setFieldFeedback(emailEl, "Check your email.", "error");
        setFieldFeedback(passEl, res.error, "error");
        showFormBanner(form, res.error, "error");
        return;
      }

      showFormBanner(form, `Welcome back, ${res.user.name}. Redirecting to your journal...`, "success");
      toast(`Signed in as ${res.user.name}`);
      setTimeout(() => {
        window.location.href = "index.html";
      }, 650);
    }, 350);
  });
}

function initSignupForm() {
  const form = document.getElementById("signupForm");
  const nameEl = document.getElementById("regName");
  const emailEl = document.getElementById("regEmail");
  const discEl = document.getElementById("regDiscipline");
  const levelEl = document.getElementById("regLevel");
  const passEl = document.getElementById("regPassword");
  const confirmEl = document.getElementById("regConfirm");
  const submitBtn = document.getElementById("signupSubmitBtn");

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    clearFormFeedback(form);

    let valid = true;
    const name = nameEl.value.trim();
    const email = emailEl.value.trim();
    const password = passEl.value;
    const confirm = confirmEl.value;

    if (name.length < 2) {
      setFieldFeedback(nameEl, "Skater name must be at least 2 characters.", "error");
      valid = false;
    } else {
      setFieldFeedback(nameEl, "Looks good.", "success");
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFieldFeedback(emailEl, "Please enter a valid email address.", "error");
      valid = false;
    } else {
      setFieldFeedback(emailEl, "Valid email format.", "success");
    }

    if (password.length < 6) {
      setFieldFeedback(passEl, "Password must be at least 6 characters.", "error");
      valid = false;
    } else {
      setFieldFeedback(passEl, "Strong password length.", "success");
    }

    if (!confirm || confirm !== password) {
      setFieldFeedback(confirmEl, "Passwords do not match.", "error");
      valid = false;
    } else {
      setFieldFeedback(confirmEl, "Passwords match.", "success");
    }

    if (!valid) {
      showFormBanner(form, "Please fix the highlighted errors to create your account.", "error");
      return;
    }

    setButtonLoading(submitBtn, true, "Creating account...");
    setTimeout(() => {
      const res = Store.registerAccount({
        name,
        email,
        password,
        discipline: discEl.value,
        level: levelEl.value,
      });
      setButtonLoading(submitBtn, false);

      if (!res.ok) {
        setFieldFeedback(emailEl, res.error, "error");
        showFormBanner(form, res.error, "error");
        return;
      }

      showFormBanner(form, `Account created for ${res.user.name}. Opening your journal...`, "success");
      toast(`Welcome to Skate Journal, ${res.user.name}`);
      setTimeout(() => {
        window.location.href = "index.html";
      }, 650);
    }, 350);
  });
}

initAuthPage();
