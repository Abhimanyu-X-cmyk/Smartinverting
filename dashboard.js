
/* =====================================
   SMART INVESTING
   DASHBOARD JAVASCRIPT
===================================== */

// 1. MOBILE SIDEBAR

const sidebar = document.getElementById("sidebar");
const menuToggle = document.getElementById("menuToggle");

if (menuToggle && sidebar) {
    menuToggle.addEventListener("click", () => {
        sidebar.classList.toggle("open");
    });
}

// Close sidebar when clicking outside

document.addEventListener("click", (event) => {
    if (!sidebar || !menuToggle) return;

    const clickedInsideSidebar = sidebar.contains(event.target);
    const clickedMenuButton = menuToggle.contains(event.target);

    if (
        !clickedInsideSidebar &&
        !clickedMenuButton &&
        window.innerWidth <= 850
    ) {
        sidebar.classList.remove("open");
    }
});

// 2. CURRENT DATE

const dateElement = document.getElementById("currentDate");

if (dateElement) {
    const today = new Date();

    dateElement.textContent = today.toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

// 3. ACTIVE SIDEBAR LINK

const navLinks = document.querySelectorAll(".nav-link");

navLinks.forEach(link => {
    link.addEventListener("click", () => {

        navLinks.forEach(item => {
            item.classList.remove("active");
        });

        if (!link.classList.contains("logout-link")) {
            link.classList.add("active");
        }

        if (sidebar) {
            sidebar.classList.remove("open");
        }
    });
});

// 4. LOGOUT PLACEHOLDER

const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", event => {
        event.preventDefault();

        alert(
            "Authentication is not connected yet. " +
            "Real logout will be enabled after backend integration."
        );
    });
}

// 5. DASHBOARD INITIALIZATION

document.addEventListener("DOMContentLoaded", () => {
    console.log("SMART INVESTING dashboard loaded.");
});
