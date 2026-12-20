
// SMART INVESTING — Interactive demo charts.
// All datasets below are fictional.

const modal = document.getElementById('modal');

function showModal(title, message) {
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalText').textContent = message;
  modal.classList.add('show');
}

function closeModal() {
  modal.classList.remove('show');
}

document.getElementById('loginBtn').addEventListener('click', () => {
  showModal(
    'Customer login',
    'Secure customer accounts are planned for a later phase. This demo does not create accounts or collect personal information.'
  );
});

document.getElementById('signupBtn').addEventListener('click', () => {
  showModal(
    'Registration coming later',
    'Account registration will only be enabled after the business, compliance requirements and authorised provider arrangements are in place.'
  );
});

document.getElementById('closeBtn').addEventListener('click', closeModal);
document.getElementById('modalOk').addEventListener('click', closeModal);

modal.addEventListener('click', event => {
  if (event.target === modal) closeModal();
});

document.getElementById('menuBtn').addEventListener('click', () => {
  document.getElementById('nav').classList.toggle('open');
});

document.querySelectorAll('#nav a').forEach(link => {
  link.addEventListener('click', () => {
    document.getElementById('nav').classList.remove('open');
  });
});

// Chart colours
const colors = [
  '#a78bfa',
  '#60a5fa',
  '#fbbf24',
  '#34d399',
  '#f472b6',
  '#fb923c'
];

function setupCanvas(canvas) {
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;

  canvas.width = Math.max(1, Math.round(rect.width * dpr));
  canvas.height = Math.max(1, Math.round(rect.height * dpr));

  const context = canvas.getContext('2d');
  context.setTransform(dpr, 0, 0, dpr, 0, 0);

  return {
    c: context,
    w: rect.width,
    h: rect.height
  };
}

function drawText(context, value, x, y, align = 'center', color = '#8f98b0', size = 10) {
  context.fillStyle = color;
  context.font = `${size}px system-ui`;
  context.textAlign = align;
  context.fillText(value, x, y);
}

function drawLine(canvas, values, labels) {
  const { c, w, h } = setupCanvas(canvas);

  const padding = { left: 42, right: 12, top: 12, bottom: 27 };
  const chartWidth = w - padding.left - padding.right;
  const chartHeight = h - padding.top - padding.bottom;

  const min = Math.min(...values) * 0.96;
  const max = Math.max(...values) * 1.04;

  const X = i => padding.left + i * chartWidth / (values.length - 1);
  const Y = v => padding.top + (max - v) / (max - min) * chartHeight;

  c.strokeStyle = '#273047';
  c.lineWidth = 1;

  for (let i = 0; i < 4; i++) {
    const y = padding.top + i * chartHeight / 3;

    c.beginPath();
    c.moveTo(padding.left, y);
    c.lineTo(w - padding.right, y);
    c.stroke();

    drawText(
      c,
      Math.round(max - (max - min) * i / 3).toLocaleString('en-IN'),
      padding.left - 7,
      y + 3,
      'right',
      '#778198',
      9
    );
  }

  const points = values.map((value, index) => [
    X(index),
    Y(value)
  ]);

  const gradient = c.createLinearGradient(0, padding.top, 0, h - padding.bottom);
  gradient.addColorStop(0, 'rgba(139,92,246,.28)');
  gradient.addColorStop(1, 'rgba(139,92,246,0)');

  c.beginPath();

  points.forEach((point, index) => {
    if (index) c.lineTo(...point);
    else c.moveTo(...point);
  });

  c.lineTo(points[points.length - 1][0], h - padding.bottom);
  c.lineTo(points[0][0], h - padding.bottom);
  c.closePath();

  c.fillStyle = gradient;
  c.fill();

  c.beginPath();

  points.forEach((point, index) => {
    if (index) c.lineTo(...point);
    else c.moveTo(...point);
  });

  c.strokeStyle = '#a78bfa';
  c.lineWidth = 2.8;
  c.lineJoin = 'round';
  c.stroke();

  points.forEach((point, index) => {
    c.beginPath();
    c.arc(point[0], point[1], 2.5, 0, Math.PI * 2);
    c.fillStyle = '#c4b5fd';
    c.fill();

    if (
      index === 0 ||
      index === Math.floor((values.length - 1) / 2) ||
      index === values.length - 1
    ) {
      drawText(c, labels[index], point[0], h - 7);
    }
  });
}

// Fictional portfolio performance data
const performance = {
  '1M': {
    v: [238000, 240500, 239800, 242000, 241300, 244500, 246000, 248500],
    l: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'Now']
  },
  '6M': {
    v: [218000, 221000, 219500, 225000, 229000, 227500, 232000, 235000, 233000, 239000, 244000, 248500],
    l: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']
  },
  '1Y': {
    v: [198000, 202000, 200500, 206000, 209000, 207500, 213000, 216000, 214000, 220000, 223000, 226000, 224000, 230000, 233000, 231000, 237000, 240000, 238000, 244000, 246000, 248500],
    l: ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D', 'J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O']
  },
  '5Y': {
    v: [100000, 108000, 105000, 119000, 125000, 121000, 138000, 145000, 140000, 159000, 171000, 166000, 182000, 195000, 189000, 211000, 224000, 218000, 239000, 248500],
    l: ['Y1', '', '', '', 'Y2', '', '', '', 'Y3', '', '', '', 'Y4', '', '', '', 'Y5', '', '', 'Now']
  },
  'ALL': {
    v: [50000, 62000, 59000, 78000, 85000, 82000, 103000, 118000, 111000, 139000, 155000, 148000, 179000, 198000, 190000, 220000, 248500],
    l: ['', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', 'Now']
  }
};

let activeRange = '1Y';

function updatePerformance() {
  drawLine(
    document.getElementById('performanceChart'),
    performance[activeRange].v,
    performance[activeRange].l
  );
}

document.querySelectorAll('#rangeTabs button').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('#rangeTabs button').forEach(item => {
      item.classList.remove('active');
    });

    button.classList.add('active');
    activeRange = button.dataset.range;
    updatePerformance();
  });
});

// Asset allocation doughnut chart
function drawDoughnut() {
  const canvas = document.getElementById('allocationChart');
  const { c, w, h } = setupCanvas(canvas);

  const values = [35, 25, 15, 10, 10, 5];
  const names = ['Stocks', 'Mutual funds', 'Bonds', 'Gold', 'Real estate', 'Other'];

  const cx = w / 2;
  const cy = h / 2;
  const radius = Math.min(w, h) * 0.38;
  const innerRadius = radius * 0.62;

  let angle = -Math.PI / 2;

  values.forEach((value, index) => {
    const next = angle + Math.PI * 2 * value / 100;

    c.beginPath();
    c.arc(cx, cy, radius, angle, next);
    c.arc(cx, cy, innerRadius, next, angle, true);
    c.closePath();

    c.fillStyle = colors[index];
    c.fill();

    angle = next;
  });

  drawText(c, '100%', cx, cy + 2, 'center', '#f4f2ff', 20);
  drawText(c, 'sample', cx, cy + 17, 'center', '#929bb1', 9);

  document.getElementById('allocationLegend').innerHTML =
    names.map((name, index) =>
      `<span><i class="dot" style="background:${colors[index]}"></i>${name} ${values[index]}%</span>`
    ).join('');
}

// Market comparison chart data
const marketSets = {
  broad: {
    name: 'Broad market',
    v: [100, 102, 99, 104, 107, 105, 109, 111, 108, 114, 116, 119]
  },
  large: {
    name: 'Large-cap',
    v: [100, 101, 103, 102, 106, 108, 107, 110, 112, 111, 115, 117]
  },
  global: {
    name: 'Global sample',
    v: [100, 98, 101, 103, 102, 106, 105, 109, 108, 112, 114, 113]
  }
};

function drawBars(canvas, sets, labels, dual = false) {
  const { c, w, h } = setupCanvas(canvas);

  const padding = { left: 30, right: 8, top: 12, bottom: 28 };
  const chartWidth = w - padding.left - padding.right;
  const chartHeight = h - padding.top - padding.bottom;

  const flat = sets.flatMap(set => set.values);
  const max = Math.max(...flat) * 1.15;

  c.strokeStyle = '#273047';

  for (let i = 0; i < 4; i++) {
    const y = padding.top + i * chartHeight / 3;

    c.beginPath();
    c.moveTo(padding.left, y);
    c.lineTo(w - padding.right, y);
    c.stroke();
  }

  const groupWidth = chartWidth / labels.length;

  sets.forEach((set, setIndex) => {
    set.values.forEach((value, index) => {
      const barWidth = dual
        ? Math.min(13, groupWidth * 0.25)
        : Math.min(23, groupWidth * 0.48);

      const x = padding.left +
        index * groupWidth +
        groupWidth / 2 +
        (dual ? (setIndex - 0.5) * (barWidth + 3) : 0) -
        barWidth / 2;

      const barHeight = value / max * chartHeight;

      c.fillStyle = set.color;
      c.beginPath();
      c.roundRect(
        x,
        padding.top + chartHeight - barHeight,
        barWidth,
        barHeight,
        3
      );
      c.fill();
    });
  });

  labels.forEach((label, index) => {
    drawText(
      c,
      label,
      padding.left + index * groupWidth + groupWidth / 2,
      h - 7,
      'center',
      '#8992a8',
      9
    );
  });
}

function updateMarket() {
  const data = marketSets[
    document.getElementById('marketSelect').value
  ];

  drawBars(
    document.getElementById('marketChart'),
    [{ values: data.v, color: '#8b5cf6' }],
    ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  );
}

document.getElementById('marketSelect').addEventListener('change', updateMarket);

// Monthly activity chart
function updateActivity() {
  drawBars(
    document.getElementById('activityChart'),
    [
      {
        values: [8, 12, 10, 15, 11, 18, 14, 16, 13, 20, 17, 22],
        color: '#a78bfa'
      },
      {
        values: [3, 4, 2, 5, 4, 6, 3, 5, 4, 7, 5, 8],
        color: '#60a5fa'
      }
    ],
    ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'],
    true
  );
}

// Risk allocation chart
function updateRisk() {
  const values = [
    ['Stocks', 35],
    ['Mutual funds', 25],
    ['Bonds', 15],
    ['Gold', 10],
    ['Real estate', 10],
    ['Other', 5]
  ];

  document.getElementById('riskList').innerHTML =
    values.map(([name, value], index) => `
      <div class="risk-row">
        <span>${name}</span>
        <div class="risk-track">
          <div class="risk-fill" style="width:${value}%;background:${colors[index]}"></div>
        </div>
        <strong>${value}%</strong>
      </div>
    `).join('');
}

function renderCharts() {
  updatePerformance();
  drawDoughnut();
  updateMarket();
  updateActivity();
  updateRisk();

  drawLine(
    document.getElementById('heroChart'),
    [198000, 202000, 200500, 206000, 209000, 207500, 213000, 216000, 214000, 220000, 223000, 226000, 224000, 230000, 233000, 231000, 237000, 240000, 238000, 244000, 246000, 248500],
    Array(22).fill('')
  );
}

let resizeTimer;

window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(renderCharts, 120);
});

renderCharts();

// Withdrawal panel: simulation only.
// No bank details, API calls, storage or money movement.
(function setupWithdrawalDemo() {
  const source = document.getElementById('withdrawSource');
  const amount = document.getElementById('withdrawAmount');
  const submit = document.getElementById('withdrawSubmit');
  const history = document.getElementById('withdrawHistory');
  const error = document.getElementById('withdrawError');

  if (!source || !amount || !submit || !history || !error) return;

  const limits = {
    cash: 25000,
    redemption: 12500,
    combined: 37500
  };

  const names = {
    cash: 'Available cash',
    redemption: 'Eligible redemption',
    combined: 'Combined overview'
  };

  let demoCount = 0;

  submit.addEventListener('click', () => {
    const value = Number(amount.value);
    const key = source.value;

    error.textContent = '';

    if (!Number.isFinite(value) || value <= 0 || !Number.isInteger(value)) {
      error.textContent = 'Enter a positive whole-number amount for the demo.';
      return;
    }

    if (value > limits[key]) {
      error.textContent = 'That amount is above the selected fictional demo limit.';
      return;
    }

    demoCount += 1;

    const row = document.createElement('tr');
    const reference = `DEMO-${String(demoCount).padStart(4, '0')}`;

    const cells = [
      reference,
      names[key],
      `₹${value.toLocaleString('en-IN')}`,
      'Simulated only'
    ];

    cells.forEach((valueText, index) => {
      const cell = document.createElement('td');

      cell.textContent = valueText;

      if (index === 3) {
        const badge = document.createElement('span');
        badge.className = 'status-demo';
        badge.textContent = valueText;
        cell.textContent = '';
        cell.appendChild(badge);
      }

      row.appendChild(cell);
    });

    if (history.querySelector('.history-empty')) {
      history.innerHTML = '';
    }

    history.prepend(row);
    amount.value = '';

    showModal(
      'Demo request created',
      `${reference} has been added to this page as a fictional simulation. No withdrawal was submitted to a bank or financial provider, and no money moved.`
    );
  });
})();

// Phase 2 market discovery.
// These rows are fictional sample values.
(function setupMarketDiscovery() {
  const rows = document.getElementById('indiaMarketRows');
  const search = document.getElementById('marketSearch');
  const category = document.getElementById('marketCategory');

  if (!rows || !search || !category) return;

  const instruments = [
    {
      name: 'Sample Technology Co.',
      symbol: 'SAMPLE-TECH',
      type: 'equity',
      label: 'Equity',
      price: '₹1,245.00',
      change: '+1.24%',
      up: true
    },
    {
      name: 'Illustrative Banking Ltd.',
      symbol: 'DEMO-BANK',
      type: 'equity',
      label: 'Equity',
      price: '₹842.50',
      change: '−0.42%',
      up: false
    },
    {
      name: 'India Broad Market ETF (Demo)',
      symbol: 'DEMO-ETF-50',
      type: 'etf',
      label: 'ETF',
      price: '₹215.80',
      change: '+0.76%',
      up: true
    },
    {
      name: 'Sample Government Bond',
      symbol: 'DEMO-GSEC',
      type: 'bond',
      label: 'Bond',
      price: '₹101.20',
      change: '+0.08%',
      up: true
    },
    {
      name: 'Illustrative Gold Product',
      symbol: 'DEMO-GOLD',
      type: 'gold',
      label: 'Gold',
      price: '₹7,250.00',
      change: '−0.15%',
      up: false
    },
    {
      name: 'Sample Renewable Energy',
      symbol: 'DEMO-RENEW',
      type: 'equity',
      label: 'Equity',
      price: '₹368.40',
      change: '+2.10%',
      up: true
    },
    {
      name: 'Sample Nifty ETF',
      symbol: 'DEMO-NIFTY',
      type: 'etf',
      label: 'ETF',
      price: '₹198.60',
      change: '+0.31%',
      up: true
    }
  ];

  function render() {
    const query = search.value.trim().toLowerCase();
    const selectedType = category.value;

    const filtered = instruments.filter(item =>
      (selectedType === 'all' || item.type === selectedType) &&
      `${item.name} ${item.symbol} ${item.label}`
        .toLowerCase()
        .includes(query)
    );

    rows.replaceChildren();

    if (!filtered.length) {
      const row = document.createElement('tr');
      const cell = document.createElement('td');

      cell.colSpan = 5;
      cell.textContent = 'No matching sample instruments.';

      row.appendChild(cell);
      rows.appendChild(row);
      return;
    }

    filtered.forEach(item => {
      const row = document.createElement('tr');

      const instrument = document.createElement('td');
      instrument.innerHTML = `
        <div class="market-instrument">
          <b>${item.name}</b>
          <small>${item.symbol}</small>
        </div>
      `;

      const typeCell = document.createElement('td');
      typeCell.textContent = item.label;

      const price = document.createElement('td');
      price.textContent = item.price;

      const change = document.createElement('td');
      change.textContent = item.change;
      change.className = `market-change ${item.up ? 'up' : 'down'}`;

      const action = document.createElement('td');
      const button = document.createElement('button');

      button.className = 'watch-demo';
      button.textContent = 'Add to watchlist';

      button.addEventListener('click', () => {
        showModal(
          'Watchlist preview',
          `${item.name} is a fictional sample instrument. A persistent customer watchlist is not connected in this demo.`
        );
      });

      action.appendChild(button);

      [
        instrument,
        typeCell,
        price,
        change,
        action
      ].forEach(cell => row.appendChild(cell));

      rows.appendChild(row);
    });
  }

  search.addEventListener('input', render);
  category.addEventListener('change', render);

  render();
})();

// Individual and business account previews
document.querySelectorAll('.account-preview').forEach(button => {
  button.addEventListener('click', () => {
    const kind = button.dataset.account || 'Account';

    showModal(
      `${kind} preview`,
      `${kind} features are shown as a design preview only. Registration, identity verification, customer records and financial services are not enabled.`
    );
  });
});
