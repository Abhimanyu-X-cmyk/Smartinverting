
/* SMARTINVERTING — demo trading interface.
   All prices, holdings, balances and orders are fictional.
   No exchange, broker, bank, payment or custody service is connected. */

const $ = id => document.getElementById(id);

const money = n =>
  '₹' + Number(n).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

const instruments = [
  {symbol:'RELIANCE',name:'Reliance Industries',price:1280.50,change:1.82,type:'Stocks',exchange:'NSE',sector:'Energy & Retail'},
  {symbol:'TCS',name:'Tata Consultancy Services',price:3420.25,change:-0.64,type:'Stocks',exchange:'NSE',sector:'IT Services'},
  {symbol:'HDFCBANK',name:'HDFC Bank',price:1675.80,change:0.92,type:'Stocks',exchange:'NSE',sector:'Banking'},
  {symbol:'INFY',name:'Infosys',price:1560.40,change:1.15,type:'Stocks',exchange:'NSE',sector:'IT Services'},
  {symbol:'ITC',name:'ITC Limited',price:438.20,change:-0.32,type:'Stocks',exchange:'NSE',sector:'Consumer Goods'},
  {symbol:'NIFTYBEES',name:'Nippon India ETF Nifty 50',price:260.15,change:0.54,type:'ETF',exchange:'NSE',sector:'Index ETF'},
  {symbol:'GOLDBEES',name:'Nippon India ETF Gold',price:75.30,change:0.34,type:'ETF',exchange:'NSE',sector:'Gold ETF'},
  {symbol:'AAPL',name:'Apple Inc.',price:195.20,change:1.22,type:'Stocks',exchange:'NASDAQ · Sample',sector:'Technology'},
  {symbol:'MSFT',name:'Microsoft Corporation',price:420.10,change:0.72,type:'Stocks',exchange:'NASDAQ · Sample',sector:'Technology'},
  {symbol:'VOO',name:'Vanguard S&P 500 ETF',price:480.40,change:0.41,type:'ETF',exchange:'NYSE · Sample',sector:'Index ETF'},
  {symbol:'NIFTY50',name:'NIFTY 50 Index',price:24850.25,change:0.72,type:'Index',exchange:'NSE',sector:'Broad market'}
];

let holdings = [
  {symbol:'RELIANCE',qty:20,avg:1210},
  {symbol:'TCS',qty:8,avg:3300},
  {symbol:'INFY',qty:15,avg:1490}
];

let watchlist = ['RELIANCE','TCS','AAPL','NIFTYBEES'];
let orders = [];
let demoBalance = 50000;
let selectedInstrument = instruments[0];
let tradeSide = 'BUY';

function toast(message) {
  const t = $('toast');
  t.textContent = message;
  t.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove('show'), 2600);
}

function instrument(symbol) {
  return instruments.find(x => x.symbol === symbol);
}

function signed(n) {
  return (n >= 0 ? '+' : '') + n.toFixed(2) + '%';
}

function changeClass(n) {
  return n >= 0 ? 'positive' : 'negative';
}

// Navigation
function navigate(page) {
  document.querySelectorAll('.page').forEach(p =>
    p.classList.toggle('active', p.id === 'page-' + page)
  );

  document.querySelectorAll('.nav-item').forEach(b =>
    b.classList.toggle('active', b.dataset.page === page)
  );

  $('sidebar').classList.remove('open');
  window.scrollTo({top:0,behavior:'smooth'});
}

document.querySelectorAll('.nav-item').forEach(b =>
  b.addEventListener('click', () => navigate(b.dataset.page))
);

document.querySelectorAll('[data-goto]').forEach(b =>
  b.addEventListener('click', () => navigate(b.dataset.goto))
);

$('mobileMenu').addEventListener('click', () =>
  $('sidebar').classList.toggle('open')
);

$('profileBtn').addEventListener('click', () =>
  toast('Account profile is a demo preview only.')
);

// Charts
function drawLineChart(canvasId, values) {
  const canvas = $(canvasId);
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth;
  const h = 240;

  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);

  const pad = 12;
  const min = Math.min(...values) - 1000;
  const max = Math.max(...values) + 1000;

  ctx.strokeStyle = '#25334a';
  ctx.lineWidth = 1;

  for (let i = 0; i < 5; i++) {
    let y = pad + i * (h - pad * 2) / 4;
    ctx.beginPath();
    ctx.moveTo(pad, y);
    ctx.lineTo(w - pad, y);
    ctx.stroke();
  }

  const pts = values.map((v, i) => ({
    x: pad + i * (w - pad * 2) / (values.length - 1),
    y: h - pad - (v - min) / (max - min) * (h - pad * 2)
  }));

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, 'rgba(140,123,255,.27)');
  grad.addColorStop(1, 'rgba(140,123,255,0)');

  ctx.beginPath();
  pts.forEach((p, i) =>
    i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)
  );
  ctx.lineTo(pts.at(-1).x, h - pad);
  ctx.lineTo(pts[0].x, h - pad);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.beginPath();
  pts.forEach((p, i) =>
    i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)
  );
  ctx.strokeStyle = '#9b8cff';
  ctx.lineWidth = 2.5;
  ctx.stroke();
}

function drawSparks() {
  document.querySelectorAll('.spark').forEach(el => {
    const vals = el.dataset.values.split(',').map(Number);
    const w = 80, h = 25;

    const points = vals.map((v, i) =>
      `${i * w / (vals.length - 1)},${h - v / 40 * h}`
    ).join(' ');

    el.innerHTML = `
      <svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
        <polyline
          points="${points}"
          fill="none"
          stroke="${el.classList.contains('down') ? '#ff7185' : '#35c995'}"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>`;
  });
}

// Portfolio
function portfolioTotals() {
  let invested = 0;
  let current = 0;

  holdings.forEach(h => {
    const a = instrument(h.symbol);
    if (a) {
      invested += h.qty * h.avg;
      current += h.qty * a.price;
    }
  });

  return {
    invested,
    current,
    profit: current - invested
  };
}

function renderPortfolio() {
  const t = portfolioTotals();

  $('portfolioValue').textContent = money(t.current);

  $('portfolioChange').textContent =
    `${t.profit >= 0 ? '+' : ''}${money(t.profit)} ` +
    `(${t.invested ? (t.profit / t.invested * 100).toFixed(2) : '0.00'}%)`;

  $('investedValue').textContent = money(t.invested);
  $('currentValue').textContent = money(t.current);
  $('fundBalance').textContent = money(demoBalance);

  const rows = holdings.map(h => {
    const a = instrument(h.symbol);

    return `
      <div class="holding-row">
        <span>
          <b>${h.symbol}</b>
          <small>${a.name}</small>
        </span>
        <span>${h.qty}</span>
        <span>${money(h.avg)}</span>
        <strong>${money(h.qty * a.price)}</strong>
      </div>`;
  }).join('');

  $('holdingRows').innerHTML =
    rows || '<div class="empty-state">No demo holdings yet.</div>';

  $('holdingPreview').innerHTML = holdings.slice(0, 3).map(h => {
    const a = instrument(h.symbol);

    return `
      <div class="holding-row">
        <span>
          <b>${h.symbol}</b>
          <small>${a.name}</small>
        </span>
        <span>${h.qty} units</span>
        <strong>${money(h.qty * a.price)}</strong>
      </div>`;
  }).join('');

  drawLineChart('mainChart', [
    t.current - 2200,
    t.current - 1800,
    t.current - 2400,
    t.current - 1100,
    t.current - 1450,
    t.current - 700,
    t.current - 900,
    t.current - 200,
    t.current + 250,
    t.current
  ]);
}

// Market movers
function renderMovers() {
  $('movers').innerHTML = instruments
    .filter(a => a.type !== 'Index')
    .slice(0, 5)
    .map(a => `
      <div class="mover-row">
        <span>
          <b>${a.symbol}</b>
          <small>${a.name}</small>
        </span>
        <span>${money(a.price)}</span>
        <strong class="${changeClass(a.change)}">
          ${signed(a.change)}
        </strong>
      </div>`
    ).join('');
}

// Markets
function renderMarket() {
  const q = ($('marketSearch').value || '').toLowerCase();
  const type = $('marketFilter').value;

  const list = instruments.filter(a =>
    (type === 'All' || a.type === type) &&
    `${a.symbol} ${a.name} ${a.sector}`.toLowerCase().includes(q)
  );

  $('marketRows').innerHTML = list.map(a => `
    <div class="market-row" data-symbol="${a.symbol}">
      <button>
        <b>${a.symbol}</b>
        <small>${a.name}</small>
      </button>
      <span>${money(a.price)}</span>
      <strong class="${changeClass(a.change)}">${signed(a.change)}</strong>
      <span>${a.type}</span>
    </div>`
  ).join('') || '<div class="empty-state">No instruments found.</div>';

  document.querySelectorAll('#marketRows [data-symbol]').forEach(row =>
    row.addEventListener('click', () =>
      showInstrument(row.dataset.symbol)
    )
  );
}

// Instrument details
function showInstrument(symbol) {
  selectedInstrument = instrument(symbol);
  if (!selectedInstrument) return;

  const a = selectedInstrument;

  $('instrumentDetail').innerHTML = `
    <div class="detail-heading">
      <div>
        <p class="eyebrow">${a.exchange} · ${a.type}</p>
        <h2>${a.name}</h2>
        <small class="muted">${a.symbol}</small>
      </div>
    </div>

    <div class="detail-price">${money(a.price)}</div>

    <div class="${changeClass(a.change)}">
      ${signed(a.change)} today
    </div>

    <div class="detail-stats">
      <div><small>SECTOR</small><b>${a.sector}</b></div>
      <div><small>MARKET</small><b>${a.exchange}</b></div>
      <div>
        <small>DAY RANGE</small>
        <b>${money(a.price * .985)} – ${money(a.price * 1.015)}</b>
      </div>
      <div><small>DATA TYPE</small><b>Illustrative</b></div>
    </div>

    <div class="trade-buttons">
      <button class="primary-btn" id="detailBuy">Buy demo</button>
      <button class="secondary-btn" id="detailSell">Sell demo</button>
    </div>

    <p class="fine-print" style="margin-top:12px">
      Illustrative instrument profile. Not a live quote or recommendation.
    </p>`;

  $('detailBuy').addEventListener('click', () => openTrade('BUY'));
  $('detailSell').addEventListener('click', () => openTrade('SELL'));
}

// Watchlist
function renderWatchlist() {
  $('watchRows').innerHTML = watchlist.map(s => {
    const a = instrument(s);

    return `
      <div class="watch-row">
        <span>
          <b>${a.symbol}</b>
          <small>${a.name}</small>
        </span>
        <span>${money(a.price)}</span>
        <strong class="${changeClass(a.change)}">${signed(a.change)}</strong>
        <button data-remove="${s}">Remove</button>
      </div>`;
  }).join('') || '<div class="empty-state">Your watchlist is empty.</div>';

  document.querySelectorAll('[data-remove]').forEach(b =>
    b.addEventListener('click', () => {
      watchlist = watchlist.filter(s => s !== b.dataset.remove);
      renderWatchlist();
    })
  );
}

$('addWatch').addEventListener('click', () => {
  const choices = instruments.filter(a => !watchlist.includes(a.symbol));

  if (!choices.length) {
    return toast('All sample instruments are already in your watchlist.');
  }

  const answer = prompt(
    'Enter symbol to add: ' + choices.map(a => a.symbol).join(', ')
  );

  if (answer) {
    const a = instrument(answer.trim().toUpperCase());

    if (a && !watchlist.includes(a.symbol)) {
      watchlist.push(a.symbol);
      renderWatchlist();
      toast(a.symbol + ' added to demo watchlist.');
    } else {
      toast('Please enter a valid available symbol.');
    }
  }
});

// Order history
function renderOrders() {
  $('orderRows').innerHTML = orders.map(o => `
    <div class="order-row">
      <span>${o.time}</span>
      <b>${o.symbol}</b>
      <span class="${o.side === 'BUY' ? 'positive' : 'negative'}">
        ${o.side}
      </span>
      <span>${o.qty}</span>
      <strong>SIMULATED</strong>
    </div>`
  ).join('');

  $('noOrders').style.display = orders.length ? 'none' : 'block';
}

// Trade modal
function openTrade(side) {
  tradeSide = side;

  document.querySelectorAll('.side-choice').forEach(b =>
    b.classList.toggle('selected', b.dataset.side === side)
  );

  $('tradeTitle').textContent =
    `${side === 'BUY' ? 'Buy' : 'Sell'} ${selectedInstrument.symbol}`;

  $('tradeQty').value = 1;
  $('tradeModal').classList.add('show');

  updateEstimate();
}

document.querySelectorAll('.side-choice').forEach(b =>
  b.addEventListener('click', () => {
    tradeSide = b.dataset.side;

    document.querySelectorAll('.side-choice').forEach(x =>
      x.classList.toggle('selected', x === b)
    );

    $('tradeTitle').textContent =
      `${tradeSide === 'BUY' ? 'Buy' : 'Sell'} ${selectedInstrument.symbol}`;

    updateEstimate();
  })
);

$('tradeQty').addEventListener('input', updateEstimate);

function updateEstimate() {
  const qty = Math.max(0, Number($('tradeQty').value) || 0);
  $('tradeEstimate').textContent =
    money(qty * selectedInstrument.price);
}

$('closeTrade').addEventListener('click', () =>
  $('tradeModal').classList.remove('show')
);

$('tradeModal').addEventListener('click', e => {
  if (e.target === $('tradeModal')) {
    $('tradeModal').classList.remove('show');
  }
});

// Simulated order confirmation
$('confirmTrade').addEventListener('click', () => {
  const qty = Math.floor(Number($('tradeQty').value));
  const a = selectedInstrument;
  const total = qty * a.price;

  if (!Number.isInteger(qty) || qty < 1) {
    return toast('Enter a valid quantity.');
  }

  const holding = holdings.find(h => h.symbol === a.symbol);

  if (tradeSide === 'BUY') {
    if (total > demoBalance) {
      return toast('Insufficient demo balance.');
    }

    demoBalance -= total;

    if (holding) {
      holding.avg =
        (holding.avg * holding.qty + total) /
        (holding.qty + qty);

      holding.qty += qty;
    } else {
      holdings.push({
        symbol: a.symbol,
        qty,
        avg: a.price
      });
    }
  } else {
    if (!holding || holding.qty < qty) {
      return toast('Not enough units in your demo holdings.');
    }

    holding.qty -= qty;
    demoBalance += total;

    if (holding.qty === 0) {
      holdings = holdings.filter(h => h.symbol !== a.symbol);
    }
  }

  orders.unshift({
    time: new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit'
    }),
    symbol: a.symbol,
    side: tradeSide,
    qty
  });

  $('tradeModal').classList.remove('show');
  renderAll();

  toast(`${tradeSide} demo order completed. No real trade was placed.`);
});

// Search, filters and chart controls
$('marketSearch').addEventListener('input', renderMarket);
$('marketFilter').addEventListener('change', renderMarket);

$('chartRange').addEventListener('change', () =>
  toast('Chart range changed — sample history only.')
);

// Render everything
function renderAll() {
  renderPortfolio();
  renderMovers();
  renderMarket();
  renderWatchlist();
  renderOrders();
}

// Start website
function init() {
  drawSparks();
  renderAll();
  showInstrument('RELIANCE');
}

window.addEventListener('resize', () => {
  const t = portfolioTotals();

  drawLineChart('mainChart', [
    t.current - 2200,
    t.current - 1800,
    t.current - 2400,
    t.current - 1100,
    t.current - 1450,
    t.current - 700,
    t.current - 900,
    t.current - 200,
    t.current + 250,
    t.current
  ]);
});

init();
