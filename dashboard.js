
document.addEventListener("DOMContentLoaded", () => {
    const sidebar = document.querySelector(".sidebar");
    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.querySelectorAll(".sidebar a[href^='#']");
    const sections = document.querySelectorAll("main section[id]");
    const breadcrumb = document.querySelector(".breadcrumb strong");

    // DATE
    const dateElement = document.getElementById("currentDate");

    if (dateElement) {
        dateElement.textContent = new Date().toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    }

    // MOBILE SIDEBAR
    function closeSidebar() {
        sidebar?.classList.remove("open");
        menuToggle?.setAttribute("aria-expanded", "false");
    }

    if (menuToggle && sidebar) {
        menuToggle.setAttribute("aria-expanded", "false");

        menuToggle.addEventListener("click", (event) => {
            event.stopPropagation();

            const opened = sidebar.classList.toggle("open");
            menuToggle.setAttribute("aria-expanded", String(opened));
        });

        document.addEventListener("click", (event) => {
            if (
                window.innerWidth <= 850 &&
                sidebar.classList.contains("open") &&
                !sidebar.contains(event.target) &&
                !menuToggle.contains(event.target)
            ) {
                closeSidebar();
            }
        });

        window.addEventListener("resize", () => {
            if (window.innerWidth > 850) closeSidebar();
        });
    }

    // NAVIGATION
    function setActiveSection(id) {
        if (!id) return;

        navLinks.forEach((link) => {
            const active = link.getAttribute("href") === `#${id}`;

            link.classList.toggle("active", active);

            if (active) {
                link.setAttribute("aria-current", "page");
            } else {
                link.removeAttribute("aria-current");
            }
        });

        const activeLink = document.querySelector(
            `.sidebar a[href="#${id}"]`
        );

        if (breadcrumb && activeLink) {
            breadcrumb.textContent = activeLink.textContent.trim();
        }
    }

    navLinks.forEach((link) => {
        link.addEventListener("click", () => {
            const id = link.getAttribute("href").slice(1);
            setActiveSection(id);
            closeSidebar();
        });
    });

    function handleHash() {
        const id = location.hash.slice(1);
        const target = document.getElementById(id);

        if (target) {
            setActiveSection(id);

            setTimeout(() => {
                target.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }, 100);
        }
    }

    window.addEventListener("hashchange", handleHash);

    if (location.hash) handleHash();

    // SCROLL NAVIGATION
    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver((entries) => {
            const visible = entries
                .filter(entry => entry.isIntersecting)
                .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

            if (visible.length) {
                setActiveSection(visible[0].target.id);
            }
        }, {
            rootMargin: "-15% 0px -65% 0px",
            threshold: [0, 0.1, 0.25, 0.5]
        });

        sections.forEach(section => observer.observe(section));
    }

    // PROFILE PREVIEW
    const profileForm = document.getElementById("profileForm");
    const profileName = document.getElementById("profileName");
    const profilePhone = document.getElementById("profilePhone");
    const profileCountry = document.getElementById("profileCountry");

    const profileDisplayName = document.getElementById("profileDisplayName");
    const profileAvatar = document.getElementById("profileAvatar");
    const topbarName = document.getElementById("topbarName");
    const topbarAvatar = document.getElementById("topbarAvatar");
    const profileMessage = document.getElementById("profileMessage");

    function updateProfilePreview() {
        const name = profileName?.value.trim() || "Investor";
        const initial = name.charAt(0).toUpperCase();

        if (profileDisplayName) profileDisplayName.textContent = name;
        if (topbarName) topbarName.textContent = name;
        if (profileAvatar) profileAvatar.textContent = initial;
        if (topbarAvatar) topbarAvatar.textContent = initial;
    }

    profileName?.addEventListener("input", updateProfilePreview);

    profileForm?.addEventListener("submit", (event) => {
        event.preventDefault();
        updateProfilePreview();

        if (profileMessage) {
            profileMessage.textContent =
                "Preview updated. Permanent saving requires backend integration.";
        }
    });

    [profilePhone, profileCountry].forEach(field => {
        field?.addEventListener("input", () => {
            if (profileMessage) {
                profileMessage.textContent =
                    "Changes are preview-only and are not saved permanently.";
            }
        });
    });

    // PORTFOLIO CHART - ILLUSTRATIVE DATA
    const canvas = document.getElementById("portfolioChart");
    const valueElement = document.getElementById("chartPortfolioValue");
    const changeElement = document.getElementById("chartPortfolioChange");
    const filterButtons = document.querySelectorAll(".chart-filter");

    const chartData = {
        "1D": [120000, 120500, 120200, 121000, 120800, 121500, 122000, 121700, 122500, 123000],
        "1W": [117000, 118000, 117500, 119000, 118500, 120000, 119500, 121000, 122000, 125000],
        "1M": [110000, 112000, 111000, 115000, 114000, 117000, 116000, 120000, 122000, 125000],
        "1Y": [90000, 94000, 92000, 98000, 100000, 103000, 107000, 105000, 115000, 125000]
    };

    const chartLabels = {
        "1D": ["9 AM", "10 AM", "11 AM", "12 PM", "1 PM", "2 PM", "3 PM", "4 PM", "5 PM", "6 PM"],
        "1W": ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun", "", ""],
        "1M": ["Week 1", "", "Week 2", "", "Week 3", "", "Week 4", "", "", ""],
        "1Y": ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Dec"]
    };

    let currentRange = "1D";
    let animationFrame = null;

    function drawChart(range) {
        if (!canvas) return;

        const context = canvas.getContext("2d");
        const rect = canvas.getBoundingClientRect();

        if (!rect.width || !rect.height) return;

        const ratio = Math.max(1, window.devicePixelRatio || 1);

        canvas.width = rect.width * ratio;
        canvas.height = rect.height * ratio;

        context.setTransform(ratio, 0, 0, ratio, 0, 0);

        const width = rect.width;
        const height = rect.height;
        const data = chartData[range];

        const padding = {
            top: 18,
            right: 12,
            bottom: 30,
            left: 12
        };

        const chartWidth = width - padding.left - padding.right;
        const chartHeight = height - padding.top - padding.bottom;

        const min = Math.min(...data) - 5000;
        const max = Math.max(...data) + 5000;

        const x = index =>
            padding.left + (index / (data.length - 1)) * chartWidth;

        const y = value =>
            padding.top + ((max - value) / (max - min)) * chartHeight;

        context.clearRect(0, 0, width, height);

        // GRID
        context.strokeStyle = "rgba(255,255,255,0.07)";
        context.lineWidth = 1;

        for (let i = 0; i < 4; i++) {
            const lineY = padding.top + (chartHeight / 3) * i;

            context.beginPath();
            context.moveTo(padding.left, lineY);
            context.lineTo(width - padding.right, lineY);
            context.stroke();
        }

        // AREA
        const gradient = context.createLinearGradient(
            0, padding.top, 0, height - padding.bottom
        );

        gradient.addColorStop(0, "rgba(128,101,237,0.32)");
        gradient.addColorStop(1, "rgba(128,101,237,0)");

        context.beginPath();
        data.forEach((value, index) => {
            if (index === 0) {
                context.moveTo(x(index), y(value));
            } else {
                context.lineTo(x(index), y(value));
            }
        });

        context.lineTo(x(data.length - 1), height - padding.bottom);
        context.lineTo(x(0), height - padding.bottom);
        context.closePath();

        context.fillStyle = gradient;
        context.fill();

        // LINE
        context.beginPath();

        data.forEach((value, index) => {
            if (index === 0) {
                context.moveTo(x(index), y(value));
            } else {
                context.lineTo(x(index), y(value));
            }
        });

        context.strokeStyle = "#9a83ff";
        context.lineWidth = 2.5;
        context.lineJoin = "round";
        context.lineCap = "round";
        context.stroke();

        // LAST POINT
        const lastX = x(data.length - 1);
        const lastY = y(data[data.length - 1]);

        context.beginPath();
        context.arc(lastX, lastY, 4, 0, Math.PI * 2);
        context.fillStyle = "#ffffff";
        context.fill();

        context.beginPath();
        context.arc(lastX, lastY, 8, 0, Math.PI * 2);
        context.strokeStyle = "rgba(154,131,255,0.55)";
        context.lineWidth = 2;
        context.stroke();

        // LABELS
        context.fillStyle = "#8992a8";
        context.font = "10px DM Sans";
        context.textAlign = "center";

        chartLabels[range].forEach((label, index) => {
            if (label) {
                context.fillText(
                    label,
                    x(index),
                    height - 9
                );
            }
        });

        const first = data[0];
        const last = data[data.length - 1];
        const difference = last - first;
        const percentage = (difference / first) * 100;

        if (valueElement) {
            valueElement.textContent = last.toLocaleString("en-IN", {
                style: "currency",
                currency: "INR",
                maximumFractionDigits: 2
            });
        }

        if (changeElement) {
            const sign = difference >= 0 ? "+" : "";

            changeElement.innerHTML =
                `${sign}${percentage.toFixed(2)}% <span>Illustrative data</span>`;
        }
    }

    function selectRange(range) {
        if (!chartData[range]) return;

        currentRange = range;

        filterButtons.forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.range === range
            );
        });

        if (animationFrame) {
            cancelAnimationFrame(animationFrame);
        }

        let frame = 0;

        function animate() {
            frame++;

            drawChart(range);

            if (frame < 8) {
                animationFrame = requestAnimationFrame(animate);
            }
        }

        animate();
    }

    filterButtons.forEach(button => {
        button.addEventListener("click", () => {
            selectRange(button.dataset.range);
        });
    });

    if (canvas) {
        selectRange(currentRange);

        window.addEventListener("resize", () => {
            drawChart(currentRange);
        });
    }

    // NOTIFICATIONS
    const notificationButton = document.querySelector(".icon-button");

    notificationButton?.addEventListener("click", () => {
        alert("You have no new notifications.");
    });

    // LOGOUT PREVIEW
    const logoutButton = document.getElementById("logoutBtn");

    logoutButton?.addEventListener("click", event => {
        event.preventDefault();

        if (confirm("Are you sure you want to log out?")) {
            window.location.href = "index.html";
        }
    });

    updateProfilePreview();
});
