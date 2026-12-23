
/* =========================================
   SMART INVESTING — DASHBOARD.JS
   PART 1 OF 2
   Front-end demo functionality only
========================================= */

document.addEventListener("DOMContentLoaded", () => {
  const $ = (selector, parent = document) =>
    parent.querySelector(selector);

  const $$ = (selector, parent = document) =>
    [...parent.querySelectorAll(selector)];

  /* =========================================
     1. PAGE NAVIGATION
  ========================================= */

  const navLinks = $$("[data-page]");
  const pages = $$(".page-section");
  const pageTitle = $("#pageTitle");

  function showPage(pageName) {
    pages.forEach(page => {
      page.classList.toggle(
        "active",
        page.id === pageName
      );
    });

    navLinks.forEach(link => {
      link.classList.toggle(
        "active",
        link.dataset.page === pageName
      );
    });

    if (pageTitle) {
      const activeLink = navLinks.find(
        link => link.dataset.page === pageName
      );

      pageTitle.textContent = activeLink
        ? activeLink.textContent.trim()
        : "Dashboard";
    }

    closeMobileSidebar();

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }

  navLinks.forEach(link => {
    link.addEventListener("click", event => {
      event.preventDefault();

      const pageName = link.dataset.page;

      if (pageName) {
        showPage(pageName);
      }
    });
  });

  /* =========================================
     2. MOBILE SIDEBAR
  ========================================= */

  const menuToggle = $("#menuToggle");
  const sidebar = $(".sidebar");
  const sidebarOverlay = $("#sidebarOverlay");

  function openMobileSidebar() {
    sidebar?.classList.add("open");
    sidebarOverlay?.classList.add("show");
    document.body.classList.add("sidebar-open");
  }

  function closeMobileSidebar() {
    sidebar?.classList.remove("open");
    sidebarOverlay?.classList.remove("show");
    document.body.classList.remove("sidebar-open");
  }

  menuToggle?.addEventListener(
    "click",
    openMobileSidebar
  );

  sidebarOverlay?.addEventListener(
    "click",
    closeMobileSidebar
  );

  /* =========================================
     3. GLOBAL SEARCH
  ========================================= */

  const searchToggle = $("#searchToggle");
  const searchPanel = $("#searchPanel");
  const globalSearch = $("#globalSearch");
  const searchResults = $("#searchResults");

  const searchablePages = [
    { name: "Overview", page: "overviewPage" },
    { name: "Markets", page: "marketsPage" },
    { name: "Portfolio", page: "portfolioPage" },
    { name: "Watchlist", page: "watchlistPage" },
    { name: "Activity", page: "activityPage" },
    { name: "Notifications", page: "notificationsPage" },
    { name: "Market News", page: "newsPage" },
    { name: "Reports", page: "reportsPage" },
    { name: "Membership", page: "membershipPage" },
    { name: "Security Centre", page: "securityPage" },
    { name: "Privacy Centre", page: "privacyPage" },
    { name: "Settings", page: "settingsPage" },
    { name: "Help & Support", page: "supportPage" }
  ];

  searchToggle?.addEventListener("click", () => {
    searchPanel?.classList.toggle("show");

    if (searchPanel?.classList.contains("show")) {
      globalSearch?.focus();
    }
  });

  globalSearch?.addEventListener("input", () => {
    const query = globalSearch.value
      .trim()
      .toLowerCase();

    if (!searchResults) return;

    searchResults.innerHTML = "";

    if (!query) {
      searchResults.innerHTML =
        '<p class="search-empty">Search pages and dashboard sections.</p>';
      return;
    }

    const matches = searchablePages.filter(item =>
      item.name.toLowerCase().includes(query)
    );

    if (!matches.length) {
      searchResults.innerHTML =
        '<p class="search-empty">No matching pages found.</p>';
      return;
    }

    matches.forEach(item => {
      const button = document.createElement("button");

      button.type = "button";
      button.className = "search-result";
      button.textContent = item.name;

      button.addEventListener("click", () => {
        showPage(item.page);
        searchPanel?.classList.remove("show");
        globalSearch.value = "";
        searchResults.innerHTML = "";
      });

      searchResults.appendChild(button);
    });
  });

  /* =========================================
     4. NOTIFICATION PANEL
  ========================================= */

  const notificationToggle = $("#notificationToggle");
  const notificationPanel = $("#notificationPanel");
  const notificationClose = $("#notificationClose");

  notificationToggle?.addEventListener("click", () => {
    notificationPanel?.classList.toggle("show");
  });

  notificationClose?.addEventListener("click", () => {
    notificationPanel?.classList.remove("show");
  });

  document.addEventListener("click", event => {
    if (
      notificationPanel &&
      notificationToggle &&
      !notificationPanel.contains(event.target) &&
      !notificationToggle.contains(event.target)
    ) {
      notificationPanel.classList.remove("show");
    }
  });

  /* =========================================
     5. DEMO PORTFOLIO CHART
  ========================================= */

  const chartCanvas = $("#portfolioChart");

  const chartRanges = {
    "1D": [125000, 125150, 124950, 125300, 125180, 125520, 125410, 125800],
    "1W": [121000, 122000, 121600, 123100, 122700, 124000, 125800],
    "1M": [116000, 117500, 118200, 117800, 120000, 122500, 121900, 125800],
    "6M": [108000, 110000, 112500, 111000, 115000, 118000, 121000, 125800],
    "1Y": [95000, 99000, 102000, 100000, 108000, 112000, 119000, 125800],
    "ALL": [80000, 85000, 91000, 95000, 103000, 110000, 118000, 125800]
  };

  let portfolioChart = null;

  function drawPortfolioChart(range = "1D") {
    if (!chartCanvas) return;

    if (typeof Chart === "undefined") {
      console.warn(
        "Chart.js is not loaded. Add its CDN script in dashboard.html."
      );
      return;
    }

    const values = chartRanges[range] || chartRanges["1D"];

    const labels = values.map((_, index) =>
      `Point ${index + 1}`
    );

    if (portfolioChart) {
      portfolioChart.destroy();
    }

    portfolioChart = new Chart(chartCanvas, {
      type: "line",

      data: {
        labels,

        datasets: [{
          label: "Sample portfolio value",
          data: values,
          borderColor: "#9875ff",
          backgroundColor: "rgba(152,117,255,0.12)",
          borderWidth: 3,
          fill: true,
          tension: 0.4,
          pointRadius: 0,
          pointHoverRadius: 5
        }]
      },

      options: {
        responsive: true,
        maintainAspectRatio: false,

        interaction: {
          intersect: false,
          mode: "index"
        },

        plugins: {
          legend: {
            display: false
          },

          tooltip: {
            backgroundColor: "#151b2d",
            titleColor: "#ffffff",
            bodyColor: "#c9cde0",
            padding: 12,

            callbacks: {
              label: context =>
                " ₹" + context.parsed.y.toLocaleString("en-IN")
            }
          }
        },

        scales: {
          x: {
            display: false,
            grid: {
              display: false
            }
          },

          y: {
            grid: {
              color: "rgba(255,255,255,0.06)"
            },

            ticks: {
              color: "#929bb0",

              callback: value =>
                "₹" + Number(value).toLocaleString("en-IN")
            }
          }
        }
      }
    });
  }

  $$(".chart-filter").forEach(button => {
    button.addEventListener("click", () => {
      $$(".chart-filter").forEach(item =>
        item.classList.remove("active")
      );

      button.classList.add("active");

      drawPortfolioChart(button.dataset.range);
    });
  });

  drawPortfolioChart("1D");

  /* =========================================
     6. DEMO DATA LABEL
  ========================================= */

  const demoLabels = $$(".demo-label");

  demoLabels.forEach(label => {
    label.textContent = "DEMO";
  });

  console.log(
 
  );
});



/* =========================================
  
========================================= */

/* =========================================
   7. MARKET CATEGORY FILTERS
========================================= */

const marketCategoryButtons =
  document.querySelectorAll("[data-category]");

const marketRows =
  document.querySelectorAll("[data-market-category]");

marketCategoryButtons.forEach(button => {
  button.addEventListener("click", () => {
    const category = button.dataset.category;

    marketCategoryButtons.forEach(item =>
      item.classList.remove("active")
    );

    button.classList.add("active");

    marketRows.forEach(row => {
      const matches =
        category === "all" ||
        row.dataset.marketCategory === category;

      row.style.display = matches ? "" : "none";
    });
  });
});


/* =========================================
   8. MARKET SEARCH
========================================= */

const marketSearch =
  document.querySelector("#marketSearch");

marketSearch?.addEventListener("input", () => {
  const query = marketSearch.value
    .trim()
    .toLowerCase();

  document.querySelectorAll("[data-market-category]")
    .forEach(row => {
      const matches =
        row.textContent.toLowerCase().includes(query);

      row.style.display = matches ? "" : "none";
    });
});


/* =========================================
   9. MARKET SORTING
========================================= */

const marketSort =
  document.querySelector("#marketSort");

marketSort?.addEventListener("change", () => {
  const tableBody =
    document.querySelector("#marketTableBody");

  if (!tableBody) return;

  const rows = [
    ...tableBody.querySelectorAll("tr")
  ];

  const sortType = marketSort.value;

  rows.sort((a, b) => {
    if (sortType === "name") {
      return a.textContent.localeCompare(b.textContent);
    }

    if (sortType === "price") {
      return getNumericValue(a) - getNumericValue(b);
    }

    return 0;
  });

  rows.forEach(row => tableBody.appendChild(row));
});

function getNumericValue(row) {
  const match = row.textContent.match(
    /[\d,]+(?:\.\d+)?/
  );

  return match
    ? Number(match[0].replace(/,/g, ""))
    : 0;
}


/* =========================================
   10. WATCHLIST
========================================= */

const watchlistButtons =
  document.querySelectorAll(".watchlist-toggle");

watchlistButtons.forEach(button => {
  button.addEventListener("click", () => {
    const isAdded =
      button.classList.toggle("added");

    button.textContent = isAdded
      ? "★ Added"
      : "☆ Add";

    button.setAttribute(
      "aria-pressed",
      String(isAdded)
    );

    showDashboardToast(
      isAdded
        ? "Added to demo watchlist"
        : "Removed from demo watchlist"
    );
  });
});


/* =========================================
   11. QUICK ACCESS BUTTONS
========================================= */

document.querySelectorAll("[data-open-page]")
  .forEach(button => {
    button.addEventListener("click", () => {
      const pageName = button.dataset.openPage;

      const target = document.querySelector(
        `[data-page="${pageName}"]`
      );

      target?.click();
    });
  });


/* =========================================
   12. DEMO PRICE ALERTS
========================================= */

const alertButtons =
  document.querySelectorAll(".create-alert");

alertButtons.forEach(button => {
  button.addEventListener("click", () => {
    showDashboardToast(
      "Demo alert created. No live market monitoring is connected."
    );
  });
});


/* =========================================
   13. REPORT DOWNLOAD
========================================= */

const reportDownload =
  document.querySelector("#downloadReport");

reportDownload?.addEventListener("click", () => {
  const report = [
    "SMART INVESTING",
    "ILLUSTRATIVE DEMO REPORT",
    "",
    "This report contains sample data only.",
    "It is not a real portfolio statement.",
    "",
    "Sample portfolio value: INR 125000",
    "Sample change: +4.17%",
    "",
    "No live market data or real transactions are included."
  ].join("\n");

  const blob = new Blob(
    [report],
    { type: "text/plain" }
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;
  link.download = "smart-investing-demo-report.txt";

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);

  showDashboardToast("Demo report downloaded.");
});


/* =========================================
   14. SUPPORT FORM
========================================= */

const supportForm =
  document.querySelector("#supportForm");

supportForm?.addEventListener("submit", event => {
  event.preventDefault();

  showDashboardToast(
    "Demo only: support message was not sent to a server."
  );

  supportForm.reset();
});


/* =========================================
   15. SETTINGS
========================================= */

const themeToggle =
  document.querySelector("#themeToggle");

themeToggle?.addEventListener("change", () => {
  showDashboardToast(
    "Theme preference control is currently a demo."
  );
});


/* =========================================
   16. PROFILE EDIT
========================================= */

const profileForm =
  document.querySelector("#profileForm");

profileForm?.addEventListener("submit", event => {
  event.preventDefault();

  showDashboardToast(
    "Demo only: profile changes were not saved."
  );
});


/* =========================================
   17. PASSWORD / SECURITY FEEDBACK
========================================= */

document.querySelectorAll(".security-action")
  .forEach(button => {
    button.addEventListener("click", () => {
      showDashboardToast(
        "Security settings require backend authentication."
      );
    });
  });


/* =========================================
   18. NOTIFICATION READ STATUS
========================================= */

document.querySelectorAll(".mark-read")
  .forEach(button => {
    button.addEventListener("click", () => {
      const notification =
        button.closest(".notification-item");

      notification?.classList.add("read");

      button.textContent = "Read";
      button.disabled = true;
    });
  });


/* =========================================
   19. MEMBERSHIP BUTTONS
========================================= */

document.querySelectorAll(".membership-action")
  .forEach(button => {
    button.addEventListener("click", () => {
      showDashboardToast(
        "Membership checkout is not connected yet."
      );
    });
  });


/* =========================================
   20. TOAST MESSAGE SYSTEM
========================================= */

function showDashboardToast(message) {
  let toast = document.querySelector(
    "#dashboardToast"
  );

  if (!toast) {
    toast = document.createElement("div");

    toast.id = "dashboardToast";
    toast.className = "dashboard-toast";

    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(window.dashboardToastTimer);

  window.dashboardToastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}


/* =========================================
   21. FOOTER YEAR
========================================= */

const footerYear =
  document.querySelector("#footerYear");

if (footerYear) {
  footerYear.textContent =
    new Date().getFullYear();
}


/* =========================================
   22. INITIAL DEMO STATUS
========================================= */

document.querySelectorAll("[data-demo-status]")
  .forEach(element => {
    element.textContent = "Demo Mode";
  });

console.log(
  "SMART INVESTING dashboard fully initialized."
);
