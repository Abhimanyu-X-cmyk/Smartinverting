
// SMART INVESTING — Interactive Demo Charts
// All chart datasets are fictional sample data.

// ===================================
// 1. MODAL AND NAVIGATION
// ===================================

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

// ===================================
// 2. CHART CONFIGURATION
// ===================================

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

function drawText(context, value, x, y,
    align = 'center',
    color = '#8f98b0',
    size = 10) {

    context.fillStyle = color;
    context.font = `${size}px system-ui`;
    context.textAlign = align;
    context.fillText(value, x, y);
}

// ===================================
// 3. PORTFOLIO PERFORMANCE GRAPH
// ===================================

function drawLine(canvas, values, labels) {
    const { c, w, h } = setupCanvas(canvas);

    const p = {
        l: 42,
        r: 12,
        t: 12,
        b: 27
    };

    const cw = w - p.l - p.r;
    const ch = h - p.t - p.b;

    const min = Math.min(...values) * 0.96;
    const max = Math.max(...values) * 1.04;

    const X = i => p.l + i * cw / (values.length - 1);
    const Y = v => p.t + (max - v) / (max - min) * ch;

    c.strokeStyle = '#273047';
    c.lineWidth = 1;

    for (let i = 0; i < 4; i++) {
        const y = p.t + i * ch / 3;

        c.beginPath();
        c.moveTo(p.l, y);
        c.lineTo(w - p.r, y);
        c.stroke();

        drawText(
            c,
            Math.round(max - (max - min) * i / 3)
                .toLocaleString('en-IN'),
            p.l - 7,
            y + 3,
            'right',
            '#778198',
            9
        );
    }

    const points = values.map((v, i) => [X(i), Y(v)]);

    const gradient = c.createLinearGradient(0, p.t, 0, h - p.b);

    gradient.addColorStop(0, 'rgba(139,92,246,.28)');
    gradient.addColorStop(1, 'rgba(139,92,246,0)');

    c.beginPath();

    points.forEach((point, i) => {
        if (i) c.lineTo(...point);
        else c.moveTo(...point);
    });

    c.lineTo(points.at(-1)[0], h - p.b);
    c.lineTo(points[0][0], h - p.b);
    c.closePath();

    c.fillStyle = gradient;
    c.fill();

    c.beginPath();

    points.forEach((point, i) => {
        if (i) c.lineTo(...point);
        else c.moveTo(...point);
    });

    c.strokeStyle = '#a78bfa';
    c.lineWidth = 2.8;
    c.lineJoin = 'round';
    c.stroke();

    points.forEach((point, i) => {
        c.beginPath();
        c.arc(point[0], point[1], 2.5, 0, Math.PI * 2);
        c.fillStyle = '#c4b5fd';
        c.fill();

        if (
            i === 0 ||
            i === Math.floor((values.length - 1) / 2) ||
            i === values.length - 1
        ) {
            drawText(c, labels[i], point[0], h - 7);
        }
    });
}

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
        document.querySelectorAll('#rangeTabs button')
            .forEach(item => item.classList.remove('active'));

        button.classList.add('active');

        activeRange = button.dataset.range;

        updatePerformance();
    });
});

// ===================================
// 4. ASSET ALLOCATION DOUGHNUT GRAPH
// ===================================

function drawDoughnut() {
    const canvas = document.getElementById('allocationChart');

    const { c, w, h } = setupCanvas(canvas);

    const values = [35, 25, 15, 10, 10, 5];

    const names = [
        'Stocks',
        'Mutual funds',
        'Bonds',
        'Gold',
        'Real estate',
        'Other'
    ];

    const cx = w / 2;
    const cy = h / 2;

    const radius = Math.min(w, h) * 0.38;
    const inner = radius * 0.62;

    let angle = -Math.PI / 2;

    values.forEach((value, i) => {
        const next = angle + Math.PI * 2 * value / 100;

        c.beginPath();

        c.arc(cx, cy, radius, angle, next);
        c.arc(cx, cy, inner, next, angle, true);

        c.closePath();

        c.fillStyle = colors[i];
        c.fill();

        angle = next;
    });

    drawText(c, '100%', cx, cy + 2, 'center', '#f4f2ff', 20);
    drawText(c, 'sample', cx, cy + 17, 'center', '#929bb1', 9);

    document.getElementById('allocationLegend').innerHTML =
        names.map((name, i) => `
            <span>
                <i class="dot" style="background:${colors[i]}"></i>
                ${name} ${values[i]}%
            </span>
        `).join('');
}

// ===================================
// 5. MARKET COMPARISON GRAPH
// ===================================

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

    const p = {
        l: 30,
        r: 8,
        t: 12,
        b: 28
    };

    const cw = w - p.l - p.r;
    const ch = h - p.t - p.b;

    const flat = sets.flatMap(set => set.values);
    const max = Math.max(...flat) * 1.15;

    c.strokeStyle = '#273047';

    for (let i = 0; i < 4; i++) {
        const y = p.t + i * ch / 3;

        c.beginPath();
        c.moveTo(p.l, y);
        c.lineTo(w - p.r, y);
        c.stroke();
    }

    const group = cw / labels.length;

    sets.forEach((set, si) => {
        set.values.forEach((value, i) => {
            const barWidth = dual
                ? Math.min(13, group * 0.25)
                : Math.min(23, group * 0.48);

            const x = p.l + i * group + group / 2 +
                (dual ? (si - 0.5) * (barWidth + 3) : 0) -
                barWidth / 2;

            const barHeight = value / max * ch;

            c.fillStyle = set.color;

            c.beginPath();

            c.roundRect(
                x,
                p.t + ch - barHeight,
                barWidth,
                barHeight,
                3
            );

            c.fill();
        });
    });

    labels.forEach((label, i) => {
        drawText(
            c,
            label,
            p.l + i * group + group / 2,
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
        [{
            values: data.v,
            color: '#8b5cf6'
        }],
        ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
         'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    );
}

document.getElementById('marketSelect')
    .addEventListener('change', updateMarket);

// ===================================
// 6. MONTHLY INVESTMENT ACTIVITY
// ===================================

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

        ['J', 'F', 'M', 'A', 'M', 'J',
         'J', 'A', 'S', 'O', 'N', 'D'],

        true
    );
}

// ===================================
// 7. RISK AND DIVERSIFICATION GRAPH
// ===================================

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
        values.map(([name, value], i) => `
            <div class="risk-row">
                <span>${name}</span>

                <div class="risk-track">
                    <div
                        class="risk-fill"
                        style="width:${value}%;background:${colors[i]}"
                    ></div>
                </div>

                <strong>${value}%</strong>
            </div>
        `).join('');
}

// ===================================
// 8. RENDER ALL GRAPHS
// ===================================

function renderCharts() {
    updatePerformance();
    drawDoughnut();
    updateMarket();
    updateActivity();
    updateRisk();

    drawLine(
        document.getElementById('heroChart'),

        [
            198000, 202000, 200500, 206000,
            209000, 207500, 213000, 216000,
            214000, 220000, 223000, 226000,
            224000, 230000, 233000, 231000,
            237000, 240000, 238000, 244000,
            246000, 248500
        ],

        Array(22).fill('')
    );
}

// ===================================
// 9. RESPONSIVE CHART RESIZING
// ===================================

let resizeTimer;

window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);

    resizeTimer = setTimeout(renderCharts, 120);
});

// Start all charts
renderCharts();
