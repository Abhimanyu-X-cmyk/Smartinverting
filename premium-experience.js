
/* SMART INVESTING — PREMIUM EXPERIENCE 2.0
   Personalised greeting + premium dashboard features.
   Demo mode only. No live trading or payments.
*/

(() => {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const $ = (s, p = document) => p.querySelector(s);
    const $$ = (s, p = document) => [...p.querySelectorAll(s)];

    const store = {
      get(key, fallback = "") {
        try {
          return localStorage.getItem(key) ?? fallback;
        } catch {
          return fallback;
        }
      },
      set(key, value) {
        try {
          localStorage.setItem(key, value);
        } catch {}
      }
    };

    function toast(message) {
      let el = $("#pxToast");

      if (!el) {
        el = document.createElement("div");
        el.id = "pxToast";
        el.className = "px-toast";
        el.setAttribute("role", "status");
        document.body.appendChild(el);
      }

      el.textContent = message;
      el.classList.add("show");

      clearTimeout(el._timer);
      el._timer = setTimeout(() => {
        el.classList.remove("show");
      }, 2500);
    }

    // =========================================
    // 1. PERSONALISED CUSTOMER GREETING
    // =========================================

    const welcomeName = $("#welcomeName");
    const profileNameInput = $("#profileName");
    const nameKey = "si_customer_display_name";

    const cleanName = value =>
      String(value || "")
        .replace(/[<>]/g, "")
        .trim()
        .replace(/\s+/g, " ")
        .slice(0, 70);

    let customerName = cleanName(store.get(nameKey, ""));

    if (!customerName && profileNameInput) {
      customerName = cleanName(profileNameInput.value);
    }

    if (!customerName && welcomeName) {
      customerName = cleanName(welcomeName.textContent);
    }

    if (!customerName || customerName.toLowerCase() === "investor") {
      customerName = "Investor";
    }

    function applyPersonalGreeting() {
      const firstName = customerName.split(/\s+/)[0] || "Investor";

      if (welcomeName) {
        welcomeName.textContent = firstName.toUpperCase();
      }

      const heading = $("#page-overview .welcome-row h1");

      if (heading && welcomeName) {
        const first = heading.firstChild;

        if (first && first.nodeType === Node.TEXT_NODE) {
          first.nodeValue = "WELCOME, ";
        }

        const last = heading.lastChild;

        if (
          last &&
          last !== welcomeName &&
          last.nodeType === Node.TEXT_NODE
        ) {
          last.nodeValue = " ✦";
        }
      }

      const hour = new Date().getHours();

      let salutation;

      if (hour >= 5 && hour < 12) {
        salutation = "GOOD MORNING";
      } else if (hour >= 12 && hour < 17) {
        salutation = "GOOD AFTERNOON";
      } else {
        salutation = "GOOD EVENING";
      }

      const greeting = $(".welcome-row p");

      if (greeting) {
        greeting.textContent = salutation;
      }

      const welcome = $(".welcome-row > div");

      if (welcome) {
        let subtitle = $(".px-welcome-subtitle", welcome);

        if (!subtitle) {
          subtitle = document.createElement("p");
          subtitle.className = "px-welcome-subtitle";

          subtitle.style.cssText =
            "margin-top:5px;color:var(--muted);" +
            "font-size:11px;line-height:1.6";

          greeting?.after(subtitle);
        }

        subtitle.textContent =
          "Your global workspace is ready. Here's your market overview.";

        if (!$(".px-welcome-meta", welcome)) {
          const meta = document.createElement("div");
          meta.className = "px-welcome-meta";

          const dot = document.createElement("span");
          dot.className = "px-dot";

          const text = document.createElement("span");
          text.textContent = "Workspace ready · Demo environment";

          meta.append(dot, text);
          welcome.appendChild(meta);
        }
      }
    }

    applyPersonalGreeting();

    // Save name from the existing Profile page.

    $("#saveProfile")?.addEventListener("click", () => {
      setTimeout(() => {
        const entered = cleanName(profileNameInput?.value);

        if (entered) {
          customerName = entered;

          store.set(nameKey, customerName);

          applyPersonalGreeting();

          toast("Your personalised welcome has been updated.");
        }
      }, 0);
    });

    if (
      profileNameInput &&
      customerName !== "Investor" &&
      !profileNameInput.value
    ) {
      profileNameInput.value = customerName;
    }

    // =========================================
    // 2. GLOBAL MARKET SNAPSHOT TICKER
    // =========================================

    const overview = $("#page-overview");

    const markets = Array.isArray(window.SMART_INVESTING_MARKETS)
      ? window.SMART_INVESTING_MARKETS
      : [];

    if (overview && !$("#pxTicker")) {
      const ticker = document.createElement("div");

      ticker.id = "pxTicker";
      ticker.className = "px-ticker";

      const label = document.createElement("span");
      label.className = "px-ticker-label";
      label.textContent = "Market snapshot";

      const track = document.createElement("div");
      track.className = "px-ticker-track";

      const tag = document.createElement("span");
      tag.className = "px-demo-tag";
      tag.textContent = "DEMO DATA";

      markets.slice(0, 8).forEach(item => {
        const entry = document.createElement("span");
        entry.className = "px-ticker-item";

        const name = document.createElement("strong");
        name.textContent = item.symbol || item.name || "Asset";

        const change = document.createElement("span");
        const n = Number(item.change);

        change.textContent = Number.isFinite(n)
          ? (n > 0 ? "+" : "") + n.toFixed(2) + "%"
          : "—";

        change.style.color = Number.isFinite(n)
          ? (n >= 0 ? "#31d69a" : "#ff7185")
          : "#929bb0";

        entry.append(name, change);
        track.appendChild(entry);
      });

      if (!markets.length) {
        track.textContent = "Market catalogue not available.";
      }

      ticker.append(label, track, tag);

      $(".welcome-row", overview)?.after(ticker);

      ticker.setAttribute(
        "aria-label",
        "Illustrative market snapshot, demo data only"
      );
    }

    // =========================================
    // 3. PREMIUM PAGE TRANSITIONS
    // =========================================

    $$(".nav-item").forEach(btn => {
      btn.addEventListener("click", () => {
        requestAnimationFrame(() => {
          const active = $(".page-section.active");

          if (active) {
            active.classList.remove("px-enter");
            void active.offsetWidth;
            active.classList.add("px-enter");
          }
        });
      });
    });

    // =========================================
    // 4. GLOBAL SEARCH SHORTCUT
    // =========================================

    document.addEventListener("keydown", event => {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();

        $("#searchTrigger")?.click();
        $("#globalSearch")?.focus();
      }

      if (event.key === "Escape") {
        $("#searchPanel")?.classList.add("hidden");
      }
    });

    // =========================================
    // 5. PRICE ALERT PREVIEW
    // =========================================

    $$("[data-price-alert], .price-alert-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        toast(
          "Price alerts are a preview feature; no live alert service is connected."
        );
      });
    });

    // =========================================
    // 6–8. PREMIUM PAGE STYLING
    // =========================================

    [
      "#page-news .panel",
      "#page-portfolio .panel",
      "#page-reports .panel"
    ].forEach(selector => {
      $$(selector).forEach(el => {
        el.classList.add("px-enter");
      });
    });

    // =========================================
    // 9. GUIDED ONBOARDING
    // =========================================

    const onboarding = $("#page-onboarding");

    if (onboarding && !$(".px-note", onboarding)) {
      const note = document.createElement("p");

      note.className = "px-note";

      note.textContent =
        "New here? Follow the steps on this page to explore the demo workspace. No investment action is performed.";

      onboarding.querySelector(".section-intro")?.appendChild(note);
    }

    // =========================================
    // 10–12. SECURITY, MEMBERSHIP, SUPPORT
    // =========================================

    [
      [
        "#page-security",
        "Security controls shown here are interface previews. Account security requires configured authentication and backend controls."
      ],
      [
        "#page-membership",
        "Premium membership is a preview. No subscription, billing or payment is enabled."
      ],
      [
        "#page-support",
        "Support requests in this demonstration are not connected to a staffed support desk."
      ]
    ].forEach(([selector, message]) => {
      const page = $(selector);

      if (page && !$(".px-note", page)) {
        const note = document.createElement("p");

        note.className = "px-note";
        note.textContent = message;

        page.appendChild(note);
      }
    });

    // =========================================
    // 13. MOBILE BOTTOM NAVIGATION
    // =========================================

    if (!$(".px-bottom-nav")) {
      const nav = document.createElement("nav");

      nav.className = "px-bottom-nav";
      nav.setAttribute("aria-label", "Quick navigation");

      [
        ["overview", "⌂", "Home"],
        ["markets", "◈", "Markets"],
        ["watchlist", "☆", "Saved"],
        ["portfolio", "▤", "Portfolio"],
        ["profile", "○", "Profile"]
      ].forEach(([page, icon, label]) => {
        const btn = document.createElement("button");

        btn.type = "button";
        btn.dataset.page = page;

        const symbol = document.createElement("span");
        symbol.textContent = icon;

        const caption = document.createElement("small");
        caption.textContent = label;

        btn.append(symbol, caption);

        btn.addEventListener("click", () => {
          const existing = $(
            '.nav-item[data-page="' + page + '"]'
          );

          if (existing) {
            existing.click();
          } else {
            $('[data-page="' + page + '"]')?.click();
          }
        });

        nav.appendChild(btn);
      });

      document.body.appendChild(nav);

      $$(".nav-item").forEach(btn => {
        btn.addEventListener("click", () => {
          $$(".px-bottom-nav button").forEach(item => {
            item.classList.toggle(
              "active",
              item.dataset.page === btn.dataset.page
            );
          });
        });
      });

      nav.querySelector(
        '[data-page="overview"]'
      )?.classList.add("active");
    }

    // =========================================
    // 14. CUSTOM DASHBOARD PREFERENCES
    // =========================================

    const prefInputs = $$("#page-custom .preference-option input");

    const prefKey = "si_premium_widget_preferences";

    let prefs = {};

    try {
      prefs = JSON.parse(store.get(prefKey, "{}")) || {};
    } catch {}

    prefInputs.forEach(input => {
      const key = (
        input.closest("label")?.textContent || ""
      ).trim().toLowerCase();

      if (Object.hasOwn(prefs, key)) {
        input.checked = !!prefs[key];
      }

      input.addEventListener("change", () => {
        prefs[key] = input.checked;

        store.set(prefKey, JSON.stringify(prefs));

        toast("Dashboard preference saved on this device.");
      });
    });

    // =========================================
    // 15. FOCUS MODE
    // =========================================

    const actions = $(".topbar-actions");

    if (actions && !$("#pxFocus")) {
      const btn = document.createElement("button");

      btn.id = "pxFocus";
      btn.type = "button";
      btn.className = "icon-button";
      btn.textContent = "◎";
      btn.title = "Toggle focus mode";
      btn.setAttribute("aria-label", "Toggle focus mode");

      btn.addEventListener("click", () => {
        document.body.classList.toggle("px-focus-mode");

        toast(
          document.body.classList.contains("px-focus-mode")
            ? "Focus mode enabled."
            : "Focus mode disabled."
        );
      });

      actions.insertBefore(btn, actions.firstChild);
    }

    // =========================================
    // 16. PRIVACY TRANSPARENCY
    // =========================================

    const privacy = $("#page-privacy");

    if (privacy && !$(".px-note", privacy)) {
      const note = document.createElement("p");

      note.className = "px-note";

      note.textContent =
        "This demo stores selected display preferences in this browser only. They are not synced to a server.";

      privacy.appendChild(note);
    }

    // =========================================
    // 17. ACCESSIBILITY CENTRE
    // =========================================

    if (!$("#pxA11yButton")) {
      const trigger = document.createElement("button");

      trigger.id = "pxA11yButton";
      trigger.className = "px-a11y-trigger";
      trigger.type = "button";
      trigger.textContent = "A";

      trigger.setAttribute(
        "aria-label",
        "Open accessibility options"
      );

      const panel = document.createElement("section");

      panel.id = "pxA11yPanel";
      panel.className = "px-a11y-panel";
      panel.hidden = true;

      const heading = document.createElement("h3");

      heading.textContent = "Accessibility options";

      panel.appendChild(heading);

      [
        ["Larger text", "px-large-text"],
        ["Higher contrast", "px-high-contrast"],
        ["Reduce motion", "px-reduce-motion"]
      ].forEach(([label, cls]) => {
        const row = document.createElement("label");

        row.append(document.createTextNode(label));

        const input = document.createElement("input");

        input.type = "checkbox";

        input.checked =
          store.get("si_" + cls, "false") === "true";

        document.body.classList.toggle(cls, input.checked);

        input.addEventListener("change", () => {
          document.body.classList.toggle(cls, input.checked);

          store.set(
            "si_" + cls,
            String(input.checked)
          );
        });

        row.appendChild(input);
        panel.appendChild(row);
      });

      const close = document.createElement("button");

      close.type = "button";
      close.className = "secondary-btn";
      close.textContent = "Close";

      close.addEventListener("click", () => {
        panel.hidden = true;
      });

      panel.appendChild(close);

      trigger.addEventListener("click", () => {
        panel.hidden = !panel.hidden;
      });

      document.body.append(trigger, panel);
    }

    // =========================================
    // 18. RELIABILITY CENTRE
    // =========================================

    const reliability = $("#page-reliability");

    if (reliability && !$(".px-note", reliability)) {
      const note = document.createElement("p");

      note.className = "px-note";

      note.textContent =
        "Market snapshots and portfolio values are illustrative demo content. No live data feed, brokerage, payment or custody service is connected.";

      reliability.appendChild(note);
    }

    // =========================================
    // ACCESSIBILITY FOR ICON BUTTONS
    // =========================================

    $$(".icon-button").forEach((btn, index) => {
      if (!btn.getAttribute("aria-label")) {
        btn.setAttribute(
          "aria-label",
          btn.title || "Dashboard action " + (index + 1)
        );
      }
    });

    console.info(
      "SMART INVESTING Premium Experience 2.0 loaded — demo mode."
    );
  });
})();
