
(() => {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // SMART INVESTING - PART 1
    // CORE, NAVIGATION & GLOBAL SEARCH
    // ==========================================

    const $ = (selector, parent = document) =>
      parent.querySelector(selector);

    const $$ = (selector, parent = document) =>
      [...parent.querySelectorAll(selector)];

    // ---------- TOAST ----------

    function showToast(message) {
      let toast = $("#dashboardToast");

      if (!toast) {
        toast = document.createElement("div");
        toast.id = "dashboardToast";
        toast.style.cssText = `
          position:fixed;
          bottom:25px;
          left:50%;
          transform:translateX(-50%);
          background:#202944;
          color:white;
          padding:13px 20px;
          border-radius:12px;
          z-index:99999;
          font-size:13px;
          box-shadow:0 8px 30px #0005;
          max-width:90%;
          text-align:center;
        `;
        document.body.appendChild(toast);
      }

      toast.textContent = message;
      toast.style.display = "block";
      clearTimeout(toast.hideTimer);

      toast.hideTimer = setTimeout(() => {
        toast.style.display = "none";
      }, 2800);
    }

    // ---------- NAVIGATION ----------

    const sidebar = $("#sidebar");
    const overlay = $("#sidebarOverlay");
    const pageTitle = $("#pageTitle");

    const pageNames = {
      overview: "Overview",
      markets: "Markets",
      portfolio: "Portfolio",
      watchlist: "Watchlist",
      activity: "Activity Centre",
      notifications: "Notifications",
      news: "Market News",
      reports: "Reports",
      membership: "Membership",
      security: "Security Centre",
      privacy: "Privacy Centre",
      settings: "Settings",
      support: "Help & Support",
      profile: "My Profile",
      onboarding: "Getting Started",
      reliability: "Platform Status",
      custom: "Custom Dashboard"
    };

    function closeSidebar() {
      sidebar?.classList.remove("active");
      overlay?.classList.remove("active");
    }

    function showPage(pageName) {
      const target = $(`#page-${pageName}`);

      if (!target) {
        showToast("This section is not available yet.");
        return;
      }

      $$("[id^='page-']").forEach(page => {
        page.classList.remove("active");
      });

      target.classList.add("active");

      $$(".nav-item[data-page]").forEach(item => {
        item.classList.toggle(
          "active",
          item.dataset.page === pageName
        );
      });

      if (pageTitle) {
        pageTitle.textContent =
          pageNames[pageName] || "Dashboard";
      }

      closeSidebar();

      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });
    }

    $$(".nav-item[data-page]").forEach(item => {
      item.addEventListener("click", () => {
        showPage(item.dataset.page);
      });
    });

    $$("[data-page]").forEach(item => {
      if (item.classList.contains("nav-item")) return;

      item.addEventListener("click", () => {
        showPage(item.dataset.page);
      });
    });

    $("#menuToggle")?.addEventListener("click", () => {
      sidebar?.classList.toggle("active");
      overlay?.classList.toggle("active");
    });

    overlay?.addEventListener("click", closeSidebar);

    // ---------- GLOBAL SEARCH ----------

    const searchTrigger = $("#searchTrigger");
    const searchPanel = $("#searchPanel");
    const globalSearch = $("#globalSearch");
    const searchResults = $("#searchResults");

    const searchablePages = [
      { name:"Overview", page:"overview", keywords:"home dashboard" },
      { name:"Markets", page:"markets", keywords:"stocks indices investments" },
      { name:"Portfolio", page:"portfolio", keywords:"holdings assets" },
      { name:"Watchlist", page:"watchlist", keywords:"saved markets" },
      { name:"Activity Centre", page:"activity", keywords:"history activity" },
      { name:"Notifications", page:"notifications", keywords:"alerts messages" },
      { name:"Market News", page:"news", keywords:"news updates" },
      { name:"Reports", page:"reports", keywords:"download statements" },
      { name:"Membership", page:"membership", keywords:"premium plans" },
      { name:"Security Centre", page:"security", keywords:"security password" },
      { name:"Privacy Centre", page:"privacy", keywords:"privacy data" },
      { name:"Settings", page:"settings", keywords:"preferences" },
      { name:"Help & Support", page:"support", keywords:"help contact" },
      { name:"My Profile", page:"profile", keywords:"account details" }
    ];

    function renderSearchResults(query) {
      if (!searchResults) return;

      const term = query.trim().toLowerCase();

      if (!term) {
        searchResults.innerHTML =
          `<p class="search-hint">Search dashboard pages and markets.</p>`;
        return;
      }

      const matches = searchablePages.filter(item =>
        `${item.name} ${item.keywords}`
          .toLowerCase()
          .includes(term)
      );

      searchResults.innerHTML = "";

      if (!matches.length) {
        searchResults.innerHTML =
          `<p class="search-hint">No matching dashboard pages found.</p>`;
        return;
      }

      matches.forEach(item => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "search-result-item";
        button.textContent = item.name;

        button.addEventListener("click", () => {
          showPage(item.page);
          searchPanel?.classList.add("hidden");
          if (globalSearch) globalSearch.value = "";
        });

        searchResults.appendChild(button);
      });
    }

    searchTrigger?.addEventListener("click", () => {
      searchPanel?.classList.toggle("hidden");

      if (!searchPanel?.classList.contains("hidden")) {
        globalSearch?.focus();
      }
    });

    globalSearch?.addEventListener("input", event => {
      renderSearchResults(event.target.value);
    });

    document.addEventListener("keydown", event => {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        searchPanel?.classList.remove("hidden");
        globalSearch?.focus();
      }

      if (event.key === "Escape") {
        searchPanel?.classList.add("hidden");
      }
    });

    // ---------- CURRENT DATE ----------

    const currentDate = $("#currentDate");

    if (currentDate) {
      currentDate.textContent =
        new Intl.DateTimeFormat("en-IN", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric"
        }).format(new Date());
    }

    // ---------- DISMISS NOTICES ----------

    $$(".notice-close").forEach(button => {
      button.addEventListener("click", () => {
        button.closest(".notice")?.remove();
      });
    });

    // ---------- INITIAL PAGE ----------

    showPage("overview");

    console.log("SMART INVESTING Part 1 loaded.");

  });
})();


(() => {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // SMART INVESTING - PART 2
    // CHART & MARKET CATALOGUE
    // ==========================================

    // ---------- PORTFOLIO CHART ----------

    const chartCanvas = document.querySelector("#portfolioChart");

    if (chartCanvas && typeof Chart !== "undefined") {

      const chartData = {
        "1D": {
          labels:["9 AM","10 AM","11 AM","12 PM","1 PM","2 PM","3 PM"],
          values:[100000,100450,100200,100800,100550,101000,101250]
        },
        "1W": {
          labels:["Mon","Tue","Wed","Thu","Fri","Sat","Sun"],
          values:[98000,99200,98700,100100,99800,101000,101250]
        },
        "1M": {
          labels:["Week 1","Week 2","Week 3","Week 4"],
          values:[95000,97500,99000,101250]
        },
        "6M": {
          labels:["Jul","Aug","Sep","Oct","Nov","Dec"],
          values:[85000,88000,92000,94000,98000,101250]
        },
        "1Y": {
          labels:["Jan","Mar","May","Jul","Sep","Dec"],
          values:[75000,81000,84000,89000,96000,101250]
        },
        "ALL": {
          labels:["2022","2023","2024","2025","2026"],
          values:[50000,62000,73000,87000,101250]
        }
      };

      const ctx = chartCanvas.getContext("2d");
      const gradient = ctx.createLinearGradient(0,0,0,300);

      gradient.addColorStop(0,"rgba(146,114,255,0.30)");
      gradient.addColorStop(1,"rgba(146,114,255,0)");

      const portfolioChart = new Chart(ctx, {
        type:"line",
        data:{
          labels:chartData["1M"].labels,
          datasets:[{
            label:"Sample Portfolio Value",
            data:chartData["1M"].values,
            borderColor:"#9272ff",
            backgroundColor:gradient,
            fill:true,
            tension:0.4,
            borderWidth:2,
            pointRadius:3,
            pointHoverRadius:6
          }]
        },
        options:{
          responsive:true,
          maintainAspectRatio:false,
          plugins:{
            legend:{display:false},
            tooltip:{
              callbacks:{
                label:context =>
                  "₹" + context.parsed.y.toLocaleString("en-IN")
              }
            }
          },
          scales:{
            x:{
              grid:{display:false},
              ticks:{color:"#929bb0"}
            },
            y:{
              grid:{color:"rgba(255,255,255,0.06)"},
              ticks:{
                color:"#929bb0",
                callback:value =>
                  "₹" + Number(value).toLocaleString("en-IN")
              }
            }
          }
        }
      });

      document.querySelectorAll(".chart-filter[data-range]")
        .forEach(button => {
          button.addEventListener("click", () => {
            const selected = chartData[button.dataset.range];
            if (!selected) return;

            document.querySelectorAll(".chart-filter[data-range]")
              .forEach(item => item.classList.remove("active"));

            button.classList.add("active");
            portfolioChart.data.labels = selected.labels;
            portfolioChart.data.datasets[0].data = selected.values;
            portfolioChart.update();
          });
        });
    }

    // ==========================================
    // MARKET CATALOGUE
    // Prices and percentage changes are DEMO only.
    // ==========================================

    const markets = [

      // INDIAN INDICES

      {name:"NIFTY 50",symbol:"NIFTY",category:"NIFTY 50",exchange:"NSE",country:"India",type:"Index",price:26150,change:0.62},
      {name:"SENSEX",symbol:"SENSEX",category:"SENSEX",exchange:"BSE",country:"India",type:"Index",price:85400,change:0.48},
      {name:"NIFTY BANK",symbol:"BANKNIFTY",category:"BANK NIFTY",exchange:"NSE",country:"India",type:"Index",price:59400,change:-0.24},
      {name:"NIFTY NEXT 50",symbol:"NEXT50",category:"Indian Stocks",exchange:"NSE",country:"India",type:"Index",price:68400,change:0.35},
      {name:"NIFTY 100",symbol:"NIFTY100",category:"Indian Stocks",exchange:"NSE",country:"India",type:"Index",price:26800,change:0.44},
      {name:"NIFTY 200",symbol:"NIFTY200",category:"Indian Stocks",exchange:"NSE",country:"India",type:"Index",price:14200,change:0.31},
      {name:"NIFTY 500",symbol:"NIFTY500",category:"Indian Stocks",exchange:"NSE",country:"India",type:"Index",price:22800,change:0.52},
      {name:"NIFTY MIDCAP 50",symbol:"MIDCAP50",category:"Indian Stocks",exchange:"NSE",country:"India",type:"Index",price:16500,change:0.41},
      {name:"NIFTY MIDCAP 100",symbol:"MIDCAP100",category:"Indian Stocks",exchange:"NSE",country:"India",type:"Index",price:57000,change:0.38},
      {name:"NIFTY MIDCAP 150",symbol:"MID150",category:"Indian Stocks",exchange:"NSE",country:"India",type:"Index",price:22000,change:0.46},
      {name:"NIFTY SMALLCAP 50",symbol:"SMALL50",category:"Indian Stocks",exchange:"NSE",country:"India",type:"Index",price:7800,change:0.27},
      {name:"NIFTY SMALLCAP 100",symbol:"SMALL100",category:"Indian Stocks",exchange:"NSE",country:"India",type:"Index",price:17600,change:0.33},
      {name:"NIFTY SMALLCAP 250",symbol:"SMALL250",category:"Indian Stocks",exchange:"NSE",country:"India",type:"Index",price:15800,change:0.29},
      {name:"NIFTY IT",symbol:"NIFTYIT",category:"Indian Stocks",exchange:"NSE",country:"India",type:"Sector Index",price:39200,change:-0.18},
      {name:"NIFTY FMCG",symbol:"FMCG",category:"Indian Stocks",exchange:"NSE",country:"India",type:"Sector Index",price:56000,change:0.21},
      {name:"NIFTY AUTO",symbol:"AUTO",category:"Indian Stocks",exchange:"NSE",country:"India",type:"Sector Index",price:25300,change:0.55},
      {name:"NIFTY PHARMA",symbol:"PHARMA",category:"Indian Stocks",exchange:"NSE",country:"India",type:"Sector Index",price:22400,change:0.14},
      {name:"NIFTY METAL",symbol:"METAL",category:"Indian Stocks",exchange:"NSE",country:"India",type:"Sector Index",price:9700,change:-0.12},
      {name:"NIFTY REALTY",symbol:"REALTY",category:"Indian Stocks",exchange:"NSE",country:"India",type:"Sector Index",price:980,change:0.67},
      {name:"NIFTY ENERGY",symbol:"ENERGY",category:"Indian Stocks",exchange:"NSE",country:"India",type:"Sector Index",price:36500,change:0.19},
      {name:"NIFTY FINANCIAL SERVICES",symbol:"FINNIFTY",category:"Indian Stocks",exchange:"NSE",country:"India",type:"Sector Index",price:27500,change:0.32},
      {name:"NIFTY PSU BANK",symbol:"PSUBANK",category:"Indian Stocks",exchange:"NSE",country:"India",type:"Sector Index",price:7200,change:0.43},
      {name:"NIFTY PRIVATE BANK",symbol:"PRIVATEBANK",category:"Indian Stocks",exchange:"NSE",country:"India",type:"Sector Index",price:26700,change:0.26},
      {name:"INDIA VIX",symbol:"INDIAVIX",category:"Indian Stocks",exchange:"NSE",country:"India",type:"Volatility Index",price:14.5,change:-1.25},
      {name:"BSE 100",symbol:"BSE100",category:"Indian Stocks",exchange:"BSE",country:"India",type:"Index",price:27600,change:0.36},
      {name:"BSE 200",symbol:"BSE200",category:"Indian Stocks",exchange:"BSE",country:"India",type:"Index",price:11900,change:0.29},
      {name:"BSE 500",symbol:"BSE500",category:"Indian Stocks",exchange:"BSE",country:"India",type:"Index",price:36500,change:0.40},
      {name:"BSE MIDCAP",symbol:"BSEMID",category:"Indian Stocks",exchange:"BSE",country:"India",type:"Index",price:46000,change:0.22},
      {name:"BSE SMALLCAP",symbol:"BSESMALL",category:"Indian Stocks",exchange:"BSE",country:"India",type:"Index",price:52000,change:0.18},

      // INDIAN STOCKS

      {name:"Reliance Industries",symbol:"RELIANCE",category:"Indian Stocks",exchange:"NSE",country:"India",type:"Stock",price:1450,change:0.72},
      {name:"TCS",symbol:"TCS",category:"Indian Stocks",exchange:"NSE",country:"India",type:"Stock",price:3250,change:-0.32},
      {name:"HDFC Bank",symbol:"HDFCBANK",category:"Indian Stocks",exchange:"NSE",country:"India",type:"Stock",price:1750,change:0.51},
      {name:"ICICI Bank",symbol:"ICICIBANK",category:"Indian Stocks",exchange:"NSE",country:"India",type:"Stock",price:1320,change:0.44},
      {name:"Infosys",symbol:"INFY",category:"Indian Stocks",exchange:"NSE",country:"India",type:"Stock",price:1580,change:-0.15},
      {name:"Bharti Airtel",symbol:"BHARTIARTL",category:"Indian Stocks",exchange:"NSE",country:"India",type:"Stock",price:1920,change:0.63},
      {name:"ITC",symbol:"ITC",category:"Indian Stocks",exchange:"NSE",country:"India",type:"Stock",price:410,change:0.25},
      {name:"Larsen & Toubro",symbol:"LT",category:"Indian Stocks",exchange:"NSE",country:"India",type:"Stock",price:3650,change:0.38},

      // INTERNATIONAL INDICES

      {name:"S&P 500",symbol:"SPX",category:"International Stocks",exchange:"NYSE",country:"USA",type:"Index",price:6800,change:0.45},
      {name:"NASDAQ Composite",symbol:"IXIC",category:"International Stocks",exchange:"NASDAQ",country:"USA",type:"Index",price:23100,change:0.78},
      {name:"Dow Jones",symbol:"DJI",category:"International Stocks",exchange:"NYSE",country:"USA",type:"Index",price:48200,change:0.31},
      {name:"NASDAQ 100",symbol:"NDX",category:"International Stocks",exchange:"NASDAQ",country:"USA",type:"Index",price:25100,change:0.61},
      {name:"Russell 2000",symbol:"RUT",category:"International Stocks",exchange:"NYSE",country:"USA",type:"Index",price:2400,change:0.25},
      {name:"FTSE 100",symbol:"UKX",category:"International Stocks",exchange:"LSE",country:"UK",type:"Index",price:9700,change:0.19},
      {name:"DAX",symbol:"DAX",category:"International Stocks",exchange:"XETRA",country:"Germany",type:"Index",price:23900,change:0.33},
      {name:"CAC 40",symbol:"CAC",category:"International Stocks",exchange:"Euronext",country:"France",type:"Index",price:8100,change:-0.12},
      {name:"Nikkei 225",symbol:"N225",category:"International Stocks",exchange:"TSE",country:"Japan",type:"Index",price:50100,change:0.56},
      {name:"Hang Seng",symbol:"HSI",category:"International Stocks",exchange:"HKEX",country:"Hong Kong",type:"Index",price:25900,change:0.42},
      {name:"Shanghai Composite",symbol:"SSEC",category:"International Stocks",exchange:"SSE",country:"China",type:"Index",price:3900,change:0.17},
      {name:"KOSPI",symbol:"KOSPI",category:"International Stocks",exchange:"KRX",country:"South Korea",type:"Index",price:4100,change:0.28},
      {name:"ASX 200",symbol:"ASX200",category:"International Stocks",exchange:"ASX",country:"Australia",type:"Index",price:8700,change:0.20},

      // GOLD AND SILVER

      {name:"Gold",symbol:"GOLD",category:"Gold",exchange:"MCX",country:"India",type:"Commodity",price:132000,change:0.62},
      {name:"Silver",symbol:"SILVER",category:"Silver",exchange:"MCX",country:"India",type:"Commodity",price:185000,change:0.81},

      // COMMODITIES

      {name:"Crude Oil",symbol:"CRUDEOIL",category:"Commodities",exchange:"MCX",country:"India",type:"Commodity",price:5400,change:-0.42},
      {name:"Natural Gas",symbol:"NATURALGAS",category:"Commodities",exchange:"MCX",country:"India",type:"Commodity",price:310,change:0.35},
      {name:"Copper",symbol:"COPPER",category:"Commodities",exchange:"MCX",country:"India",type:"Commodity",price:950,change:0.26},
      {name:"Aluminium",symbol:"ALUMINIUM",category:"Commodities",exchange:"MCX",country:"India",type:"Commodity",price:255,change:0.16},

      // CURRENCIES

      {name:"USD / INR",symbol:"USDINR",category:"Currency",exchange:"NSE",country:"India",type:"Currency",price:90.2,change:0.12},
      {name:"EUR / INR",symbol:"EURINR",category:"Currency",exchange:"NSE",country:"India",type:"Currency",price:105.4,change:-0.08},
      {name:"GBP / INR",symbol:"GBPINR",category:"Currency",exchange:"NSE",country:"India",type:"Currency",price:120.1,change:0.15},
      {name:"USD / JPY",symbol:"USDJPY",category:"Currency",exchange:"Global",country:"Global",type:"Currency",price:155.2,change:0.10},
      {name:"EUR / USD",symbol:"EURUSD",category:"Currency",exchange:"Global",country:"Global",type:"Currency",price:1.17,change:-0.05},

      // MUTUAL FUNDS, ETFs AND BONDS

      {name:"Nifty 50 Index Fund",symbol:"NIFTYFUND",category:"Mutual Funds",exchange:"AMFI",country:"India",type:"Mutual Fund",price:250,change:0.45},
      {name:"Nifty Next 50 Fund",symbol:"NEXTFUND",category:"Mutual Funds",exchange:"AMFI",country:"India",type:"Mutual Fund",price:180,change:0.34},
      {name:"Gold ETF",symbol:"GOLDETF",category:"ETFs",exchange:"NSE",country:"India",type:"ETF",price:95,change:0.58},
      {name:"Silver ETF",symbol:"SILVERETF",category:"ETFs",exchange:"NSE",country:"India",type:"ETF",price:120,change:0.66},
      {name:"Government Bond",symbol:"GOVBOND",category:"Government Bonds",exchange:"RBI",country:"India",type:"Bond",price:1000,change:0.05},
      {name:"Corporate Bond",symbol:"CORPBOND",category:"Corporate Bonds",exchange:"BSE",country:"India",type:"Bond",price:1000,change:0.04}
    ];

    // Share catalogue with Parts 3 and 4.
    window.SMART_INVESTING_MARKETS = markets;

    console.log(
      "Market catalogue loaded:",
      markets.length,
      "starter demo entries."
    );

  });
})();


(() => {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // SMART INVESTING - PART 3
    // MARKETS, FILTERS & WATCHLIST
    // ==========================================

    const $ = selector => document.querySelector(selector);
    const $$ = selector => [...document.querySelectorAll(selector)];

    const markets = window.SMART_INVESTING_MARKETS || [];

    const marketTableBody = $("#marketTableBody");
    const marketSearch = $("#marketSearch");
    const marketSort = $("#marketSort");
    const assetDetail = $("#assetDetail");

    let selectedCategory = "All";

    function toast(message) {
      let element = $("#dashboardToast");

      if (!element) {
        element = document.createElement("div");
        element.id = "dashboardToast";
        element.style.cssText = `
          position:fixed;
          bottom:25px;
          left:50%;
          transform:translateX(-50%);
          background:#202944;
          color:white;
          padding:13px 20px;
          border-radius:12px;
          z-index:99999;
          font-size:13px;
          box-shadow:0 8px 30px #0005;
        `;
        document.body.appendChild(element);
      }

      element.textContent = message;
      element.style.display = "block";
      clearTimeout(element.hideTimer);

      element.hideTimer = setTimeout(() => {
        element.style.display = "none";
      }, 2800);
    }

    function price(value) {
      return Number(value).toLocaleString("en-IN", {
        maximumFractionDigits: 2
      });
    }

    // ---------- WATCHLIST STORAGE ----------

    const WATCH_KEY = "smartInvestingDemoWatchlist";

    function loadWatchlist() {
      try {
        const saved = JSON.parse(
          localStorage.getItem(WATCH_KEY) || "[]"
        );

        return Array.isArray(saved) ? saved : [];
      } catch {
        return [];
      }
    }

    let watchlist = loadWatchlist();

    function saveWatchlist() {
      try {
        localStorage.setItem(
          WATCH_KEY,
          JSON.stringify(watchlist)
        );
      } catch {
        toast("Unable to save watchlist on this device.");
      }
    }

    // ---------- MARKET TABLE ----------

    function updateWatchButtons() {
      $$(".watch-add-btn").forEach(button => {
        const saved = watchlist.includes(button.dataset.asset);

        button.textContent = saved ? "★" : "☆";
        button.classList.toggle("saved", saved);
      });
    }

    function renderMarkets() {
      if (!marketTableBody) return;

      const query = (marketSearch?.value || "")
        .trim()
        .toLowerCase();

      let filtered = markets.filter(market => {
        const categoryMatch =
          selectedCategory === "All" ||
          market.category === selectedCategory;

        const searchMatch =
          `${market.name} ${market.symbol} ${market.exchange} ${market.country} ${market.type}`
            .toLowerCase()
            .includes(query);

        return categoryMatch && searchMatch;
      });

      const sort = marketSort?.value || "name";

      if (sort === "price") {
        filtered.sort((a,b) => b.price - a.price);
      } else if (sort === "change") {
        filtered.sort((a,b) => b.change - a.change);
      } else {
        filtered.sort((a,b) =>
          a.name.localeCompare(b.name)
        );
      }

      marketTableBody.innerHTML = "";

      if (!filtered.length) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 6;
        cell.textContent = "No matching markets found.";

        row.appendChild(cell);
        marketTableBody.appendChild(row);
        return;
      }

      filtered.forEach(market => {
        const row = document.createElement("tr");
        row.dataset.symbol = market.symbol;

        const nameCell = document.createElement("td");
        const name = document.createElement("strong");
        name.textContent = market.name;

        const symbol = document.createElement("small");
        symbol.textContent = market.symbol;
        symbol.style.display = "block";
        symbol.style.color = "#929bb0";

        nameCell.append(name, symbol);

        const exchangeCell = document.createElement("td");
        exchangeCell.textContent = market.exchange;

        const typeCell = document.createElement("td");
        typeCell.textContent = market.type;

        const priceCell = document.createElement("td");
        priceCell.textContent = "₹" + price(market.price);

        const changeCell = document.createElement("td");
        changeCell.textContent =
          `${market.change > 0 ? "+" : ""}${market.change.toFixed(2)}%`;

        changeCell.className =
          market.change >= 0 ? "positive" : "negative";

        const actionCell = document.createElement("td");
        const watchButton = document.createElement("button");

        watchButton.type = "button";
        watchButton.className = "watch-add-btn";
        watchButton.dataset.asset = market.symbol;
        watchButton.setAttribute(
          "aria-label",
          "Add " + market.name + " to watchlist"
        );

        actionCell.appendChild(watchButton);

        row.append(
          nameCell,
          exchangeCell,
          typeCell,
          priceCell,
          changeCell,
          actionCell
        );

        marketTableBody.appendChild(row);
      });

      updateWatchButtons();
    }

    // ---------- CATEGORY FILTERS ----------

    $$(".category-card[data-category]").forEach(button => {
      button.addEventListener("click", () => {
        selectedCategory = button.dataset.category || "All";

        $$(".category-card[data-category]").forEach(item => {
          item.classList.toggle("active", item === button);
        });

        renderMarkets();
      });
    });

    marketSearch?.addEventListener("input", renderMarkets);
    marketSort?.addEventListener("change", renderMarkets);

    // ---------- WATCHLIST BUTTONS ----------

    document.addEventListener("click", event => {
      const button = event.target.closest(".watch-add-btn");
      if (!button) return;

      const symbol = button.dataset.asset;
      if (!symbol) return;

      if (watchlist.includes(symbol)) {
        watchlist = watchlist.filter(item => item !== symbol);
        toast("Removed from watchlist.");
      } else {
        watchlist.push(symbol);
        toast("Added to watchlist.");
      }

      saveWatchlist();
      renderWatchlist();
      updateWatchButtons();
    });

    // ---------- WATCHLIST DISPLAY ----------

    function renderWatchlist() {
      const container = $("#watchlistItems");
      const count = $("#watchlistCount");

      if (count) count.textContent = watchlist.length;
      if (!container) return;

      container.innerHTML = "";

      if (!watchlist.length) {
        const empty = document.createElement("p");
        empty.className = "empty-state";
        empty.textContent =
          "Your watchlist is empty. Add markets from the Markets section.";

        container.appendChild(empty);
        return;
      }

      watchlist.forEach(symbol => {
        const market = markets.find(item =>
          item.symbol === symbol
        );

        if (!market) return;

        const item = document.createElement("div");
        item.className = "watchlist-item";

        const name = document.createElement("strong");
        name.textContent = market.name;

        const details = document.createElement("span");
        details.textContent =
          `${market.symbol} · ₹${price(market.price)} · ${market.change > 0 ? "+" : ""}${market.change.toFixed(2)}%`;

        const remove = document.createElement("button");
        remove.type = "button";
        remove.textContent = "Remove";

        remove.addEventListener("click", () => {
          watchlist = watchlist.filter(value => value !== symbol);

          saveWatchlist();
          renderWatchlist();
          updateWatchButtons();

          toast("Removed from watchlist.");
        });

        item.append(name, details, remove);
        container.appendChild(item);
      });
    }

    // ---------- MARKET TICKER ----------

    const ticker = $("#marketTicker");

    if (ticker) {
      const tickerSymbols = [
        "NIFTY",
        "SENSEX",
        "BANKNIFTY",
        "SPX",
        "IXIC",
        "GOLD"
      ];

      ticker.innerHTML = "";

      tickerSymbols.forEach(symbol => {
        const market = markets.find(item =>
          item.symbol === symbol
        );

        if (!market) return;

        const item = document.createElement("span");
        item.className = "ticker-item";

        item.textContent =
          `${market.name}: ${price(market.price)} (${market.change > 0 ? "+" : ""}${market.change}%) · DEMO`;

        ticker.appendChild(item);
      });
    }

    // ---------- MARKET DETAILS ----------

    function showMarketDetail(market) {
      if (!assetDetail) return;

      assetDetail.innerHTML = "";

      const heading = document.createElement("h3");
      heading.textContent = market.name;

      const subtitle = document.createElement("p");
      subtitle.textContent =
        `${market.symbol} · ${market.exchange} · ${market.country}`;

      const value = document.createElement("h2");
      value.textContent = "₹" + price(market.price);

      const movement = document.createElement("p");
      movement.textContent =
        `${market.change > 0 ? "+" : ""}${market.change.toFixed(2)}% sample change`;

      const type = document.createElement("p");
      type.textContent = "Instrument type: " + market.type;

      const disclaimer = document.createElement("small");
      disclaimer.textContent =
        "Illustrative demo data. This is not a live market quote.";

      assetDetail.append(
        heading,
        subtitle,
        value,
        movement,
        type,
        disclaimer
      );
    }

    marketTableBody?.addEventListener("click", event => {
      const row = event.target.closest("tr[data-symbol]");

      if (!row || event.target.closest("button")) return;

      const market = markets.find(item =>
        item.symbol === row.dataset.symbol
      );

      if (market) showMarketDetail(market);
    });

    // ---------- INITIALISE ----------

    renderMarkets();
    renderWatchlist();
    updateWatchButtons();

    console.log("SMART INVESTING Part 3 loaded.");

  });
})();


(() => {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // SMART INVESTING - PART 4
    // FINAL DASHBOARD FEATURES
    // ==========================================

    const $ = selector => document.querySelector(selector);
    const $$ = selector => [...document.querySelectorAll(selector)];

    function toast(message) {
      let element = $("#dashboardToast");

      if (!element) {
        element = document.createElement("div");
        element.id = "dashboardToast";
        element.style.cssText = `
          position:fixed;
          bottom:25px;
          left:50%;
          transform:translateX(-50%);
          background:#202944;
          color:white;
          padding:13px 20px;
          border-radius:12px;
          z-index:99999;
          font-size:13px;
          box-shadow:0 8px 30px #0005;
        `;
        document.body.appendChild(element);
      }

      element.textContent = message;
      element.style.display = "block";

      clearTimeout(element.hideTimer);

      element.hideTimer = setTimeout(() => {
        element.style.display = "none";
      }, 2800);
    }

    const markets = window.SMART_INVESTING_MARKETS || [];

    // ---------- NOTIFICATIONS ----------

    $("#markAllRead")?.addEventListener("click", () => {
      $$(".notification-item").forEach(item => {
        item.classList.remove("unread");
        item.classList.add("read");
      });

      toast("Notifications marked as read.");
    });

    // ---------- DEMO MARKET NEWS ----------

    const demoNews = [
      {
        title:"Indian Market Overview",
        description:"Explore Indian market benchmarks and sector indices.",
        category:"Indian Markets"
      },
      {
        title:"Global Market Overview",
        description:"Explore major international indices and exchanges.",
        category:"Global Markets"
      },
      {
        title:"Commodities Watch",
        description:"Explore gold, silver, energy and other commodities.",
        category:"Commodities"
      },
      {
        title:"ETF Market",
        description:"Explore exchange-traded funds and their categories.",
        category:"ETFs"
      },
      {
        title:"Fixed Income",
        description:"Explore government and corporate bond categories.",
        category:"Bonds"
      }
    ];

    function renderNews(container, items) {
      if (!container) return;

      container.innerHTML = "";

      items.forEach(news => {
        const card = document.createElement("div");
        card.className = "news-item";

        const heading = document.createElement("strong");
        heading.textContent = news.title;

        const description = document.createElement("p");
        description.textContent = news.description;

        const category = document.createElement("small");
        category.textContent =
          news.category + " · Demo content";

        card.append(heading, description, category);
        container.appendChild(card);
      });
    }

    renderNews($("#newsFeed"), demoNews);
    renderNews($("#overviewNews"), demoNews.slice(0, 2));

    // ---------- SAMPLE REPORT DOWNLOAD ----------

    $("#downloadReport")?.addEventListener("click", () => {

      const report = [
        "SMART INVESTING",
        "SAMPLE MARKET CATALOGUE REPORT",
        "Generated: " + new Date().toLocaleString("en-IN"),
        "",
        "IMPORTANT NOTICE:",
        "This is an illustrative demo report.",
        "It contains no real customer holdings or live market quotes.",
        "",
        "MARKET CATALOGUE",
        "",
        ...markets.map(market =>
          [
            market.name,
            market.symbol,
            market.exchange,
            market.country,
            market.type,
            "DEMO DATA"
          ].join(" | ")
        )
      ].join("\n");

      const blob = new Blob([report], {
        type:"text/plain;charset=utf-8"
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "SMART-INVESTING-DEMO-REPORT.txt";

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(url), 1000);

      toast("Sample report downloaded.");
    });

    // ---------- PROFILE PREVIEW ----------

    $("#saveProfile")?.addEventListener("click", () => {
      const nameInput = $("#profileName");
      const name = nameInput?.value.trim();

      if (!name) {
        toast("Please enter your name.");
        return;
      }

      const firstName = name.split(/\s+/)[0];

      const welcomeName = $("#welcomeName");
      const sidebarUserName = $("#sidebarUserName");
      const profileAvatar = $("#profileAvatar");
      const profileMessage = $("#profileMessage");

      if (welcomeName) {
        welcomeName.textContent = firstName;
      }

      if (sidebarUserName) {
        sidebarUserName.textContent = name;
      }

      if (profileAvatar) {
        profileAvatar.textContent =
          firstName.charAt(0).toUpperCase();
      }

      if (profileMessage) {
        profileMessage.textContent =
          "Profile preview updated. Server saving is not connected.";
      }

      toast("Profile preview updated.");
    });

    // ---------- SUPPORT FORM ----------

    $("#supportForm")?.addEventListener("submit", event => {
      event.preventDefault();

      const feedback = $("#supportFeedback");

      if (feedback) {
        feedback.textContent =
          "Demo form only. Your support message has not been sent.";
      }

      toast("Support form is currently in demo mode.");
    });

    // ---------- LOGOUT ----------

    $("#logoutBtn")?.addEventListener("click", () => {
      const confirmed = window.confirm(
        "Return to the SMART INVESTING login page?"
      );

      if (confirmed) {
        window.location.href = "index.html";
      }
    });

    // ---------- CATALOGUE INFORMATION ----------

    console.log(
      "SMART INVESTING fully initialised.",
      markets.length,
      "starter demo instruments loaded."
    );

  });
})();
