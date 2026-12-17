(function () {
  "use strict";

  const SESSION_KEY = "horizonDemoSession";

  function getSession() {
    try {
      return JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
    } catch (error) {
      console.error("Unable to read the demo session.", error);
      return null;
    }
  }

  function showToast(message, type) {
    const region = document.getElementById("toast-region");
    if (!region) return;
    const toast = document.createElement("div");
    toast.className = "toast" + (type === "error" ? " toast-error" : "");
    toast.setAttribute("role", type === "error" ? "alert" : "status");
    const icon = document.createElement("span");
    icon.className = "toast-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = type === "error" ? "!" : "✓";
    const text = document.createElement("span");
    text.textContent = message;
    toast.append(icon, text);
    region.append(toast);
    window.setTimeout(function () {
      toast.classList.add("toast-leave");
      window.setTimeout(function () { toast.remove(); }, 220);
    }, 3000);
  }

  function initLogin() {
    const form = document.getElementById("form-login");
    if (!form) return;

    const usernameInput = document.getElementById("input-username");
    const passwordInput = document.getElementById("input-password");
    const passwordToggle = document.getElementById("btn-password-visibility");
    const loginLinks = [
      "link-forgot-password",
      "link-open-account",
      "link-security-center"
    ];

    loginLinks.forEach(function (id) {
      const link = document.getElementById(id);
      link.addEventListener("click", function () {
        showToast("Demo feature only");
      });
    });

    passwordToggle.addEventListener("click", function () {
      const isVisible = passwordInput.type === "text";
      passwordInput.type = isVisible ? "password" : "text";
      passwordToggle.textContent = isVisible ? "Show" : "Hide";
      passwordToggle.setAttribute("aria-label", isVisible ? "Show password" : "Hide password");
      passwordToggle.setAttribute("aria-pressed", String(!isVisible));
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const username = usernameInput.value.trim();
      const password = passwordInput.value;
      if (!username || !password) {
        showToast("Enter both your username and password to sign in.", "error");
        (!username ? usernameInput : passwordInput).focus();
        return;
      }

      const session = {
        isAuthenticated: "true",
        username: username,
        accountId: "4829-0192",
        loginTime: new Date().toISOString(),
        remember: document.getElementById("checkbox-remember").checked
      };
      try {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
      } catch (error) {
        console.error("Unable to save the demo session.", error);
        showToast("Your browser could not start a demo session. Please enable session storage.", "error");
        return;
      }
      window.location.href = "dashboard.html";
    });
  }

  function initDashboard() {
    if (document.body.dataset.page !== "dashboard") return;
    const session = getSession();
    if (!session || session.isAuthenticated !== "true") {
      window.location.replace("index.html");
      return;
    }

    const cleanUsername = String(session.username || "Alex Morgan").trim() || "Alex Morgan";
    const displayName = cleanUsername.split(/\s+/)[0];
    document.getElementById("profile-name").textContent = cleanUsername;
    document.getElementById("welcome-name").textContent = displayName;
    document.getElementById("profile-avatar").textContent = displayName.charAt(0).toUpperCase();
    document.getElementById("cardholder-name").textContent = cleanUsername.toUpperCase();
    document.getElementById("account-number").textContent = String(session.accountId || "4829-0192").slice(-4);

    const navItems = Array.from(document.querySelectorAll(".nav-item[data-view]"));
    const panels = Array.from(document.querySelectorAll("[data-panel]"));
    const pageTitle = document.getElementById("page-title");
    const viewTitles = {
      balance: "Your balance",
      statement: "Account activity",
      "instant-transfer": "Instant Transfer",
      transfers: "Transfers",
      cards: "Your cards"
    };

    function showView(name) {
      panels.forEach(function (panel) {
        panel.hidden = panel.dataset.panel !== name;
      });
      navItems.forEach(function (item) {
        const active = item.dataset.view === name;
        item.classList.toggle("is-active", active);
        if (active) item.setAttribute("aria-current", "page");
        else item.removeAttribute("aria-current");
      });
      pageTitle.textContent = viewTitles[name] || viewTitles.balance;
      if (name === "balance") {
        pageTitle.textContent = "Good morning, ";
        const nameSpan = document.createElement("span");
        nameSpan.id = "welcome-name";
        nameSpan.dataset.testid = "welcome-name";
        nameSpan.textContent = displayName;
        const sparkle = document.createElement("span");
        sparkle.className = "wave";
        sparkle.setAttribute("aria-hidden", "true");
        sparkle.textContent = "✦";
        pageTitle.append(nameSpan, " ", sparkle);
      }
      const sidebar = document.getElementById("sidebar");
      sidebar.classList.remove("is-open");
      document.getElementById("btn-mobile-menu").setAttribute("aria-expanded", "false");
    }

    navItems.forEach(function (item) {
      item.addEventListener("click", function () { showView(item.dataset.view); });
    });

    const mobileMenuButton = document.getElementById("btn-mobile-menu");
    mobileMenuButton.addEventListener("click", function () {
      const isOpen = document.getElementById("sidebar").classList.toggle("is-open");
      mobileMenuButton.setAttribute("aria-expanded", String(isOpen));
    });

    document.getElementById("btn-see-statements").addEventListener("click", function () { showView("statement"); });
    document.getElementById("btn-view-all-accounts").addEventListener("click", function () {
      showToast("You're viewing all of your demo accounts.");
    });
    document.getElementById("btn-balance-info").addEventListener("click", function () {
      showToast("Total balance combines your Horizon checking and savings accounts.");
    });
    document.getElementById("btn-balance-options").addEventListener("click", function () {
      showToast("Account options are a demo feature only.");
    });
    document.getElementById("btn-insight-details").addEventListener("click", function () {
      showToast("Your savings insights are a demo feature only.");
    });
    document.getElementById("btn-help-center").addEventListener("click", function () {
      showToast("The help center is a demo feature only.");
    });
    document.getElementById("btn-notifications").addEventListener("click", function () {
      showToast("You're all caught up. No new notifications.");
    });

    document.querySelectorAll("[data-filter]").forEach(function (button) {
      button.addEventListener("click", function () {
        const filter = button.dataset.filter;
        document.querySelectorAll("[data-filter]").forEach(function (item) {
          const selected = item === button;
          item.classList.toggle("is-selected", selected);
          item.setAttribute("aria-pressed", String(selected));
        });
        document.querySelectorAll("#transaction-rows tr").forEach(function (row) {
          row.hidden = filter !== "all" && row.dataset.type !== filter;
        });
      });
    });

    document.getElementById("btn-date-filter").addEventListener("click", function () {
      showToast("Showing transactions from the last 30 days.");
    });
    document.getElementById("btn-download-statement").addEventListener("click", function () {
      showToast("Statement download is a demo feature only.");
    });

    function attachConfirmation(formId, feedbackId, formatMessage) {
      const form = document.getElementById(formId);
      const feedback = document.getElementById(feedbackId);
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!form.reportValidity()) return;
        const message = formatMessage(new FormData(form));
        feedback.textContent = message;
        feedback.hidden = false;
        showToast("Demo transfer confirmed.");
      });
    }

    attachConfirmation("form-instant-transfer", "instant-transfer-feedback", function (data) {
      const amount = Number(data.get("amount")).toLocaleString("en-US", { style: "currency", currency: "USD" });
      return amount + " transfer to " + data.get("recipient") + " is confirmed in this demo.";
    });
    attachConfirmation("form-scheduled-transfer", "scheduled-transfer-feedback", function (data) {
      const amount = Number(data.get("amount")).toLocaleString("en-US", { style: "currency", currency: "USD" });
      return amount + " transfer scheduled for " + data.get("date") + " in this demo.";
    });
    document.getElementById("transfer-date").min = new Date().toISOString().slice(0, 10);

    const freezeButton = document.getElementById("btn-freeze-card");
    const cardStatus = document.getElementById("card-status");
    freezeButton.addEventListener("click", function () {
      const frozen = freezeButton.getAttribute("aria-pressed") !== "true";
      freezeButton.setAttribute("aria-pressed", String(frozen));
      freezeButton.classList.toggle("is-frozen", frozen);
      freezeButton.innerHTML = frozen ? '<span aria-hidden="true">✓</span> Unfreeze card' : '<span aria-hidden="true">⊘</span> Freeze card';
      cardStatus.classList.toggle("is-frozen", frozen);
      cardStatus.innerHTML = frozen ? "<i></i> Frozen" : "<i></i> Active";
      const cardFeedback = document.getElementById("card-feedback");
      cardFeedback.textContent = frozen ? "Your demo card is frozen. New purchases will be declined." : "Your demo card is active and ready to use.";
      cardFeedback.hidden = false;
    });
    document.getElementById("btn-card-details").addEventListener("click", function () {
      showToast("Card details are hidden in this demo.");
    });
    document.getElementById("btn-request-card").addEventListener("click", function () {
      showToast("Card requests are a demo feature only.");
    });
    document.getElementById("btn-manage-virtual-card").addEventListener("click", function () {
      showToast("Virtual card management is a demo feature only.");
    });

    const modal = document.getElementById("logout-modal");
    const dialog = document.getElementById("logout-dialog");
    const logoutButton = document.getElementById("btn-menu-logout");
    let previouslyFocused = null;
    function openModal() {
      previouslyFocused = document.activeElement;
      modal.hidden = false;
      document.body.classList.add("modal-open");
      dialog.focus();
      document.getElementById("btn-logout-cancel").focus();
    }
    function closeModal() {
      modal.hidden = true;
      document.body.classList.remove("modal-open");
      if (previouslyFocused) previouslyFocused.focus();
    }
    logoutButton.addEventListener("click", openModal);
    document.getElementById("btn-logout-cancel").addEventListener("click", closeModal);
    document.getElementById("btn-logout-close").addEventListener("click", closeModal);
    modal.addEventListener("click", function (event) {
      if (event.target === modal) closeModal();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !modal.hidden) closeModal();
      if (event.key === "Tab" && !modal.hidden) {
        const focusable = Array.from(modal.querySelectorAll("button:not([disabled])"));
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
    document.getElementById("btn-logout-confirm")?.addEventListener("click", function () {
      window.environment = "QA";
      window.targetedSurvey = "TRUE";
      window.uftemp = Math.random();
      document.cookie = `uftemp=${window.uftemp}; path=/; SameSite=Lax`;
      
      var mdDetail = null;
      
      window.addEventListener("MDigital_Invite_Displayed", function (event) {
        mdDetail = event.detail || true;
      }, { once: true });
      window.addEventListener("MDigital_Form_Displayed", function (event) {
        mdDetail = event.detail || true;
      }, { once: true });
      window.addEventListener("MDigital_Invite_Declined", function (event) {
        window.location.href = "index.html";
      }, { once: true });
      window.addEventListener("MDigital_Invite_Skipped", function (event) {
        window.location.href = "index.html";
      }, { once: true });
      window.addEventListener("MDigital_Form_Close_Submitted", function (event) {
        window.location.href = "index.html";
      }, { once: true });
      window.addEventListener("MDigital_Form_Close_No_Submit", function (event) {
        window.location.href = "index.html";
      }, { once: true });
      window.addEventListener("MDigital_Submit_Feedback", function (event) {
        window.location.href = "index.html";
      }, { once: true });

      if (window.KAMPYLE_ONSITE_SDK && typeof window.KAMPYLE_ONSITE_SDK.updatePageView === 'function'){
        window.KAMPYLE_ONSITE_SDK.updatePageView();
      }
      sessionStorage.removeItem(SESSION_KEY);

      setTimeout(function () {
        if (mdDetail) {
          console.log("Validated mdDetail:", mdDetail);
        } else {
          window.location.href = "index.html";
        }
      }, 3000);
    });
  }

  initLogin();
  initDashboard();
}());
