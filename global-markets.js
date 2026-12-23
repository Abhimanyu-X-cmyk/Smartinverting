(() => {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // SMART INVESTING
    // GLOBAL MARKETS EXPLORER
    // ==========================================

    const $ = selector => document.querySelector(selector);

    const explorer = $("#globalMarketsExplorer");

    // Stop safely if the Explorer is not on this page.
    if (!explorer) return;

    // Read the existing dashboard catalogue.
    const markets = window.SMART_INVESTING_MARKETS || [];

    // Explorer elements.
    const instrumentCount = $("#globalInstrumentCount");
    const countryCount = $("#globalCountryCount");
    const exchangeCount = $("#globalExchangeCount");

    const regionFilter = $("#globalRegion");
    const countryFilter = $("#globalCountry");
    const typeFilter = $("#globalType");
    const exchangeFilter = $("#globalExchange");

    const searchInput = $("#globalMarketsSearch");
    const resetButton = $("#resetGlobalFilters");

    const resultCount = $("#globalResultCount");
    const tableBody = $("#globalMarketsBody");

    // ==========================================
    // REGION DIRECTORY
    // ==========================================

    const countryRegions = {
      "India": "Asia",
      "USA": "North America",
      "UK": "Europe",
      "Germany": "Europe",
      "France": "Europe",
      "Japan": "Asia",
      "Hong Kong": "Asia",
      "China": "Asia",
      "South Korea": "Asia",
      "Australia": "Oceania",
      "Global": "Global"
    };

    function getRegion(country) {
      return countryRegions[country] || "Other";
    }

    // ==========================================
    // HELPER FUNCTIONS
    // ==========================================

    function uniqueValues(items, property) {
      return [...new Set(
        items
          .map(item => item[property])
          .filter(value => value && String(value).trim())
      )].sort((a, b) => a.localeCompare(b));
    }

    function addOptions(select, values, defaultLabel) {
      if (!select) return;

      const previousValue = select.value;

      select.innerHTML = "";

      const firstOption = document.createElement("option");
      firstOption.value = "";
      firstOption.textContent = defaultLabel;

      select.appendChild(firstOption);

      values.forEach(value => {
        const option = document.createElement("option");

        option.value = value;
        option.textContent = value;

        select.appendChild(option);
      });

      if (values.includes(previousValue)) {
        select.value = previousValue;
      }
    }

    // ==========================================
    // POPULATE FILTERS
    // ==========================================

    function populateFilters() {

      const regions = [...new Set(
        markets.map(market => getRegion(market.country))
      )].sort();

      const countries = uniqueValues(markets, "country");
      const exchanges = uniqueValues(markets, "exchange");
      const types = uniqueValues(markets, "type");

      addOptions(
        regionFilter,
        regions,
        "All regions"
      );

      addOptions(
        countryFilter,
        countries,
        "All countries"
      );

      addOptions(
        exchangeFilter,
        exchanges,
        "All exchanges"
      );

      // Include any instrument types found in the catalogue.
      addOptions(
        typeFilter,
        types,
        "All asset types"
      );
    }

    // ==========================================
    // DIRECTORY STATISTICS
    // ==========================================

    function updateStatistics() {

      const countries = uniqueValues(markets, "country")
        .filter(country => country !== "Global");

      const exchanges = uniqueValues(markets, "exchange")
        .filter(exchange => exchange !== "Global");

      if (instrumentCount) {
        instrumentCount.textContent =
          markets.length.toLocaleString("en-IN");
      }

      if (countryCount) {
        countryCount.textContent =
          countries.length.toLocaleString("en-IN");
      }

      if (exchangeCount) {
        exchangeCount.textContent =
          exchanges.length.toLocaleString("en-IN");
      }

      const labels = explorer.querySelectorAll(
        ".global-stat-card small"
      );

      if (labels[0]) {
        labels[0].textContent = "Starter catalogue entries";
      }

      if (labels[1]) {
        labels[1].textContent = "Countries represented";
      }

      if (labels[2]) {
        labels[2].textContent = "Exchanges represented";
      }
    }

    // ==========================================
    // FILTERING
    // ==========================================

    function getFilteredMarkets() {

      const region = regionFilter?.value || "";
      const country = countryFilter?.value || "";
      const type = typeFilter?.value || "";
      const exchange = exchangeFilter?.value || "";

      const query = (searchInput?.value || "")
        .trim()
        .toLowerCase();

      return markets.filter(market => {

        const regionMatch =
          !region || getRegion(market.country) === region;

        const countryMatch =
          !country || market.country === country;

        const typeMatch =
          !type || market.type === type;

        const exchangeMatch =
          !exchange || market.exchange === exchange;

        const searchMatch =
          `${market.name} ${market.symbol} ${market.country} ${market.type} ${market.exchange} ${market.category}`
            .toLowerCase()
            .includes(query);

        return (
          regionMatch &&
          countryMatch &&
          typeMatch &&
          exchangeMatch &&
          searchMatch
        );
      });
    }

    // ==========================================
    // SAFE TABLE CELL CREATION
    // ==========================================

    function createCell(value, className = "") {

      const cell = document.createElement("td");

      cell.textContent = value || "—";

      if (className) {
        cell.className = className;
      }

      return cell;
    }

    // ==========================================
    // RENDER GLOBAL DIRECTORY
    // ==========================================

    function renderDirectory() {

      if (!tableBody) return;

      const filtered = getFilteredMarkets();

      tableBody.innerHTML = "";

      if (resultCount) {
        resultCount.textContent =
          `${filtered.length} of ${markets.length} catalogue entries`;
      }

      if (!filtered.length) {

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 6;
        cell.className = "empty-state";
        cell.textContent =
          "No matching instruments found. Try changing your filters.";

        row.appendChild(cell);
        tableBody.appendChild(row);

        return;
      }

      filtered.forEach(market => {

        const row = document.createElement("tr");

        // Instrument name.
        const nameCell = document.createElement("td");

        const name = document.createElement("strong");
        name.textContent = market.name;

        const symbol = document.createElement("small");
        symbol.textContent = market.symbol;
        symbol.style.display = "block";
        symbol.style.opacity = "0.7";

        nameCell.append(name, symbol);

        // Other columns.
        const symbolCell = createCell(market.symbol);
        const countryCell = createCell(market.country);
        const typeCell = createCell(market.type);
        const exchangeCell = createCell(market.exchange);

        // Clearly identify demo catalogue entries.
        const statusCell = document.createElement("td");

        const status = document.createElement("span");
        status.className = "global-market-status";
        status.textContent = "Catalogue / Demo";

        statusCell.appendChild(status);

        row.append(
          nameCell,
          symbolCell,
          countryCell,
          typeCell,
          exchangeCell,
          statusCell
        );

        tableBody.appendChild(row);
      });
    }

    // ==========================================
    // FILTER EVENTS
    // ==========================================

    [
      regionFilter,
      countryFilter,
      typeFilter,
      exchangeFilter
    ].forEach(select => {

      select?.addEventListener("change", renderDirectory);

    });

    searchInput?.addEventListener(
      "input",
      renderDirectory
    );

    // ==========================================
    // RESET FILTERS
    // ==========================================

    resetButton?.addEventListener("click", () => {

      if (regionFilter) regionFilter.value = "";
      if (countryFilter) countryFilter.value = "";
      if (typeFilter) typeFilter.value = "";
      if (exchangeFilter) exchangeFilter.value = "";

      if (searchInput) searchInput.value = "";

      renderDirectory();

    });

    // ==========================================
    // INITIALISE EXPLORER
    // ==========================================

    populateFilters();

    updateStatistics();

    renderDirectory();

    console.log(
      "SMART INVESTING Global Markets Explorer loaded.",
      markets.length,
      "catalogue entries."
    );

  });

})();