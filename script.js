
/* ============================================
   SMARTINVESTING
   PREMIUM FINTECH DASHBOARD
   SCRIPT.JS
============================================ */

"use strict";

/* ============================================
   1. DOM ELEMENTS
============================================ */

const sidebar = document.getElementById("sidebar");
const menuToggle = document.getElementById("menuToggle");

const pageTitle = document.getElementById("pageTitle");
const pageBreadcrumb = document.getElementById("pageBreadcrumb");

const navItems = document.querySelectorAll(".nav-item");
const pageSections = document.querySelectorAll(".page-section");

const marketSearch = document.getElementById("marketSearch");
const marketFilter = document.getElementById("marketFilter");

const marketsTable = document.getElementById("marketsTable");
const watchlistTable = document.getElementById("watchlistTable");

const assetDetail = document.getElementById("assetDetail");

const modal = document.getElementById("connectionModal");
const modalTitle = document.getElementById("modalTitle");
const modalMessage = document.getElementById("modalMessage");

const toast = document.getElementById("toast");
const toastMessage = document.getElementById("toastMessage");

const chartCanvas = document.getElementById("performanceChart");
const chartPeriod = document.getElementById("chartPeriod");


/* ============================================
   2. SAMPLE MARKET DATA
============================================ */

/*
  These values are illustrative examples.
  They are NOT live prices or executable quotes.
*/

const marketData = [
  {
    name: "Reliance Industries",
    symbol: "RELIANCE",
    category: "stock",
    price: "₹1,250.00",
    description: "Example Indian equity instrument."
  },
  {
    name: "Tata Consultancy Services",
    symbol: "TCS",
    category: "stock",
    price: "₹3,450.00",
    description: "Example technology-sector equity instrument."
  },
  {
    name: "HDFC Bank",
    symbol: "HDFCBANK",
    category: "stock",
    price: "₹1,650.00",
    description: "Example banking-sector equity instrument."
  },
  {
    name: "Nifty 50 ETF",
    symbol: "NIFTYETF",
    category: "etf",
    price: "₹250.00",
    description: "Example exchange-traded fund."
  },
  {
    name: "Gold",
    symbol: "GOLD",
    category: "gold",
    price: "₹98,500.00",
    description: "Illustrative gold price per 10 grams."
  },
  {
    name: "Government Bond",
    symbol: "GOVBOND",
    category: "bond",
    price: "₹1,000.00",
    description: "Example government bond instrument."
  },
  {
    name: "Equity Mutual Fund",
    symbol: "EQFUND",
    category: "mutual",
    price: "₹150.00 NAV",
    description: "Example equity mutual fund NAV."
  }
];


/* ============================================
   3. WATCHLIST
============================================ */

let watchlist = [
  "Reliance Industries",
  "Tata Consultancy Services",
  "Gold",
  "Nifty 50 ETF",
  "Government Bond"
];

function updateWatchlistCount() {
  const countElement = document.getElementById("watchlistCount");

  if (countElement) {
    countElement.textContent =
      String(watchlist.length).padStart(2, "0");
  }
}

function renderWatchlist() {

  if (!watchlistTable) return;

  watchlistTable.innerHTML = "";

  if (watchlist.length === 0) {
    watchlistTable.innerHTML = `
      <tr>
        <td colspan="5">
          <div class="empty-state">
            <span>☆</span>
            <h3>Your watchlist is empty</h3>
            <p>Add instruments from the Markets section.</p>
          </div>
        </td>
      </tr>
    `;

    updateWatchlistCount();
    return;
  }

  watchlist.forEach(name => {

    const asset = marketData.find(item => item.name === name);

    if (!asset) return;

    const row = document.createElement("tr");

    const cells = [
      asset.name,
      asset.category.toUpperCase(),
      asset.price,
      "Illustrative"
    ];

    cells.forEach(value => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.appendChild(cell);
    });

    const actionCell = document.createElement("td");

    const removeButton = document.createElement("button");

    removeButton.className = "small-action";
    removeButton.textContent = "Remove";

    removeButton.addEventListener("click", () => {
      removeFromWatchlist(asset.name);
    });

    actionCell.appendChild(removeButton);
    row.appendChild(actionCell);

    watchlistTable.appendChild(row);
  });

  updateWatchlistCount();
}

function addToWatchlist(name) {

  if (watchlist.includes(name)) {
    showToast("This asset is already in your watchlist.");
    return;
  }

  watchlist.push(name);

  renderWatchlist();

  showToast("Asset added to your watchlist.");
}

function removeFromWatchlist(name) {

  watchlist = watchlist.filter(item => item !== name);

  renderWatchlist();

  showToast("Asset removed from watchlist.");
}


/* ============================================
   4. MARKET TABLE
============================================ */

function renderMarkets() {

  if (!marketsTable) return;

  const searchTerm = marketSearch
    ? marketSearch.value.toLowerCase().trim()
    : "";

  const selectedCategory = marketFilter
    ? marketFilter.value
    : "all";

  const filteredAssets = marketData.filter(asset => {

    const matchesSearch =
      asset.name.toLowerCase().includes(searchTerm) ||
      asset.symbol.toLowerCase().includes(searchTerm);

    const matchesCategory =
      selectedCategory === "all" ||
      asset.category === selectedCategory;

    return matchesSearch && matchesCategory;

  });

  marketsTable.innerHTML = "";

  if (filteredAssets.length === 0) {

    marketsTable.innerHTML = `
      <tr>
        <td colspan="5">
          <div class="empty-state">
            <span>⌕</span>
            <h3>No matching instruments</h3>
            <p>Try another search or category.</p>
          </div>
        </td>
      </tr>
    `;

    return;
  }

  filteredAssets.forEach(asset => {

    const row = document.createElement("tr");

    const nameCell = document.createElement("td");
    nameCell.textContent = asset.name;

    const categoryCell = document.createElement("td");
    categoryCell.textContent = asset.category;

    const priceCell = document.createElement("td");
    priceCell.textContent = asset.price;

    const statusCell = document.createElement("td");
    statusCell.innerHTML =
      '<span class="table-badge">Illustrative</span>';

    const actionCell = document.createElement("td");

    const button = document.createElement("button");

    button.className = "small-action";
    button.textContent = "Details";

    button.addEventListener("click", () => {
      showAssetDetails(asset);
    });

    actionCell.appendChild(button);

    row.append(
      nameCell,
      categoryCell,
      priceCell,
      statusCell,
      actionCell
    );

    marketsTable.appendChild(row);

  });
}


/* ============================================
   5. ASSET DETAILS
============================================ */

function showAssetDetails(asset) {

  if (!assetDetail) return;

  assetDetail.innerHTML = "";

  const heading = document.createElement("h3");
  heading.textContent = asset.name;

  const symbol = document.createElement("p");
  symbol.textContent = "Symbol: " + asset.symbol;

  const category = document.createElement("p");
  category.textContent =
    "Category: " + asset.category.toUpperCase();

  const price = document.createElement("p");
  price.textContent =
    "Example price: " + asset.price;

  const description = document.createElement("p");
  description.textContent = asset.description;

  const notice = document.createElement("p");
  notice.textContent =
    "Illustrative information only. This is not a live quote or investment recommendation.";

  const button = document.createElement("button");
  button.className = "primary-button";
  button.style.marginTop = "15px";
  button.textContent = watchlist.includes(asset.name)
    ? "Remove from Watchlist"
    : "Add to Watchlist";

  button.addEventListener("click", () => {

    if (watchlist.includes(asset.name)) {
      removeFromWatchlist(asset.name);
    } else {
      addToWatchlist(asset.name);
    }

    showAssetDetails(asset);

  });

  assetDetail.append(
    heading,
    symbol,
    category,
    price,
    description,
    notice,
    button
  );
}


/* ============================================
   6. NAVIGATION
============================================ */

function navigateToPage(pageName) {

  pageSections.forEach(section => {
    section.classList.remove("active");
  });

  navItems.forEach(item => {
    item.classList.remove("active");
  });

  const targetPage =
    document.getElementById("page-" + pageName);

  const targetNav =
    document.querySelector(
      `.nav-item[data-page="${pageName}"]`
    );

  if (!targetPage) return;

  targetPage.classList.add("active");

  if (targetNav) {
    targetNav.classList.add("active");
  }

  const readableName = pageName
    .split("-")
    .map(word =>
      word.charAt(0).toUpperCase() + word.slice(1)
    )
    .join(" ");

  if (pageTitle) {
    pageTitle.textContent = readableName;
  }

  if (pageBreadcrumb) {
    pageBreadcrumb.textContent = readableName;
  }

  closeSidebar();

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });

  if (pageName === "markets") {
    renderMarkets();
  }

  if (pageName === "watchlist") {
    renderWatchlist();
  }

}

navItems.forEach(item => {

  item.addEventListener("click", () => {

    const page = item.dataset.page;

    navigateToPage(page);

  });

});

document.querySelectorAll("[data-goto]").forEach(button => {

  button.addEventListener("click", () => {
    navigateToPage(button.dataset.goto);
  });

});


/* ============================================
   7. MOBILE SIDEBAR
============================================ */

function openSidebar() {

  if (!sidebar) return;

  sidebar.classList.add("open");

  let overlay = document.querySelector(".sidebar-overlay");

  if (!overlay) {

    overlay = document.createElement("div");

    overlay.className = "sidebar-overlay";

    document.body.appendChild(overlay);

  }

  overlay.classList.add("show");

  overlay.addEventListener("click", closeSidebar, {
    once: true
  });

}

function closeSidebar() {

  if (sidebar) {
    sidebar.classList.remove("open");
  }

  const overlay =
    document.querySelector(".sidebar-overlay");

  if (overlay) {
    overlay.classList.remove("show");
  }

}

if (menuToggle) {

  menuToggle.addEventListener("click", () => {

    if (sidebar.classList.contains("open")) {
      closeSidebar();
    } else {
      openSidebar();
    }

  });

}


/* ============================================
   8. MODAL SYSTEM
============================================ */

function openModal(title, message) {

  if (!modal) return;

  modalTitle.textContent = title;
  modalMessage.textContent = message;

  modal.classList.add("show");

}

function closeModal() {

  if (modal) {
    modal.classList.remove("show");
  }

}

const closeModalButton =
  document.getElementById("closeModal");

const modalOkay =
  document.getElementById("modalOkay");

if (closeModalButton) {
  closeModalButton.addEventListener("click", closeModal);
}

if (modalOkay) {
  modalOkay.addEventListener("click", closeModal);
}

if (modal) {

  modal.addEventListener("click", event => {

    if (event.target === modal) {
      closeModal();
    }

  });

}

document.addEventListener("keydown", event => {

  if (event.key === "Escape") {
    closeModal();
    closeSidebar();
  }

});


/* ============================================
   9. TOAST NOTIFICATIONS
============================================ */

let toastTimeout;

function showToast(message) {

  if (!toast || !toastMessage) return;

  toastMessage.textContent = message;

  toast.classList.add("show");

  clearTimeout(toastTimeout);

  toastTimeout = setTimeout(() => {

    toast.classList.remove("show");

  }, 2800);

}


/* ============================================
   10. CATEGORY FILTERS
============================================ */

document.querySelectorAll(".category-card").forEach(card => {

  card.addEventListener("click", () => {

    const category = card.dataset.filter;

    if (marketFilter) {
      marketFilter.value = category;
    }

    navigateToPage("markets");

    renderMarkets();

  });

});


/* ============================================
   11. SEARCH AND FILTER EVENTS
============================================ */

if (marketSearch) {

  marketSearch.addEventListener("input", renderMarkets);

}

if (marketFilter) {

  marketFilter.addEventListener("change", renderMarkets);

}


/* ============================================
   12. DATE DISPLAY
============================================ */

function updateDate() {

  const dateElement =
    document.getElementById("currentDate");

  if (!dateElement) return;

  const now = new Date();

  dateElement.textContent = now.toLocaleDateString(
    "en-IN",
    {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric"
    }
  );

}


/* ============================================
   13. PORTFOLIO CHART
============================================ */

const chartValues = {

  "1W": [30, 38, 34, 48, 43, 58, 64],

  "1M": [25, 32, 29, 40, 36, 49, 45, 59, 55, 70],

  "3M": [20, 28, 25, 35, 32, 43, 39, 52, 48, 65],

  "6M": [15, 24, 21, 34, 30, 44, 39, 54, 50, 68],

  "1Y": [12, 18, 25, 21, 32, 29, 41, 37, 49, 56, 62, 75]

};

function drawChart() {

  if (!chartCanvas) return;

  const container = chartCanvas.parentElement;

  if (!container) return;

  const width = container.clientWidth;
  const height = container.clientHeight;

  if (!width || !height) return;

  const pixelRatio = window.devicePixelRatio || 1;

  chartCanvas.width = width * pixelRatio;
  chartCanvas.height = height * pixelRatio;

  const context = chartCanvas.getContext("2d");

  context.setTransform(
    pixelRatio,
    0,
    0,
    pixelRatio,
    0,
    0
  );

  context.clearRect(0, 0, width, height);

  const period = chartPeriod
    ? chartPeriod.value
    : "1M";

  const values = chartValues[period] || chartValues["1M"];

  const padding = {
    top: 15,
    right: 12,
    bottom: 15,
    left: 12
  };

  const chartWidth =
    width - padding.left - padding.right;

  const chartHeight =
    height - padding.top - padding.bottom;

  const minimum = Math.min(...values) - 8;
  const maximum = Math.max(...values) + 8;

  const points = values.map((value, index) => {

    const x =
      padding.left +
      (index / (values.length - 1)) * chartWidth;

    const y =
      padding.top +
      chartHeight -
      ((value - minimum) / (maximum - minimum)) *
      chartHeight;

    return { x, y };

  });


  /* Grid lines */

  context.strokeStyle = "rgba(255,255,255,0.055)";
  context.lineWidth = 1;

  for (let i = 0; i < 4; i++) {

    const y =
      padding.top + (chartHeight / 3) * i;

    context.beginPath();
    context.moveTo(padding.left, y);
    context.lineTo(width - padding.right, y);
    context.stroke();

  }


  /* Gradient area */

  const gradient = context.createLinearGradient(
    0,
    padding.top,
    0,
    height
  );

  gradient.addColorStop(
    0,
    "rgba(146,112,255,0.28)"
  );

  gradient.addColorStop(
    1,
    "rgba(146,112,255,0)"
  );

  context.beginPath();

  context.moveTo(points[0].x, points[0].y);

  points.forEach(point => {
    context.lineTo(point.x, point.y);
  });

  context.lineTo(
    points[points.length - 1].x,
    height - padding.bottom
  );

  context.lineTo(
    points[0].x,
    height - padding.bottom
  );

  context.closePath();

  context.fillStyle = gradient;
  context.fill();


  /* Chart line */

  context.beginPath();

  points.forEach((point, index) => {

    if (index === 0) {
      context.moveTo(point.x, point.y);
    } else {
      context.lineTo(point.x, point.y);
    }

  });

  context.strokeStyle = "#a78bfa";
  context.lineWidth = 2.5;
  context.lineJoin = "round";
  context.lineCap = "round";

  context.stroke();


  /* Last point */

  const lastPoint = points[points.length - 1];

  context.beginPath();

  context.arc(
    lastPoint.x,
    lastPoint.y,
    4,
    0,
    Math.PI * 2
  );

  context.fillStyle = "#c4b5fd";
  context.fill();

}

if (chartPeriod) {

  chartPeriod.addEventListener("change", drawChart);

}


/* ============================================
   14. NOTIFICATION BUTTON
============================================ */

const notificationBtn =
  document.getElementById("notificationBtn");

if (notificationBtn) {

  notificationBtn.addEventListener("click", () => {

    showToast("You are viewing the SMARTINVESTING preview.");

  });

}


/* ============================================
   15. FUND BUTTONS
============================================ */

const depositBtn =
  document.getElementById("depositBtn");

const withdrawBtn =
  document.getElementById("withdrawBtn");

if (depositBtn) {

  depositBtn.addEventListener("click", () => {

    openModal(
      "Payment Provider Required",
      "Deposits are disabled in this preview. A verified payment provider, secure backend and required compliance setup are needed."
    );

  });

}

if (withdrawBtn) {

  withdrawBtn.addEventListener("click", () => {

    openModal(
      "Withdrawal Provider Required",
      "Withdrawals are disabled in this preview. Secure provider integration and verified account processing are required."
    );

  });

}


/* ============================================
   16. INITIALIZATION
============================================ */

function initializeDashboard() {

  updateDate();

  updateWatchlistCount();

  renderWatchlist();

  renderMarkets();

  /*
    Draw after layout is available.
  */

  requestAnimationFrame(() => {
    drawChart();
  });

  console.log(
    "SMARTINVESTING dashboard initialized."
  );

}

initializeDashboard();


/* ============================================
   17. RESIZE HANDLER
============================================ */

let resizeTimer;

window.addEventListener("resize", () => {

  clearTimeout(resizeTimer);

  resizeTimer = setTimeout(() => {

    drawChart();

  }, 150);

});


/* ============================================
   END OF SCRIPT
============================================ */
