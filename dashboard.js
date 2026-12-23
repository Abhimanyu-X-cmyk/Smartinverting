
/* =========================================
   SMART INVESTING
   COMPLETE DASHBOARD JAVASCRIPT
========================================= */

// 1. ELEMENTS

const sidebar = document.getElementById("sidebar");
const menuToggle = document.getElementById("menuToggle");


// 2. MOBILE SIDEBAR

if (menuToggle && sidebar) {

    menuToggle.addEventListener("click", () => {
        sidebar.classList.toggle("open");
    });

    document.addEventListener("click", (event) => {

        const insideSidebar = sidebar.contains(event.target);
        const clickedMenu = menuToggle.contains(event.target);

        if (
            !insideSidebar &&
            !clickedMenu &&
            window.innerWidth <= 850
        ) {
            sidebar.classList.remove("open");
        }

    });

}


// 3. CURRENT DATE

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


// 4. SIDEBAR NAVIGATION

const navLinks = document.querySelectorAll(".nav-link");

navLinks.forEach(link => {

    link.addEventListener("click", () => {

        const target = link.getAttribute("href");

        if (!target || !target.startsWith("#")) return;

        navLinks.forEach(item => {
            item.classList.remove("active");
        });

        link.classList.add("active");

        if (sidebar) {
            sidebar.classList.remove("open");
        }

    });

});


// 5. PROFILE FORM

const profileForm = document.getElementById("profileForm");

const profileName = document.getElementById("profileName");
const profilePhone = document.getElementById("profilePhone");
const profileCountry = document.getElementById("profileCountry");

const profileDisplayName =
    document.getElementById("profileDisplayName");

const profileAvatar =
    document.getElementById("profileAvatar");

const topbarName =
    document.getElementById("topbarName");

const topbarAvatar =
    document.getElementById("topbarAvatar");

const profileMessage =
    document.getElementById("profileMessage");


// Update displayed name while typing

if (profileName) {

    profileName.addEventListener("input", () => {

        const name = profileName.value.trim();
        const displayName = name || "User Account";
        const initial = name ? name.charAt(0).toUpperCase() : "U";

        if (profileDisplayName) {
            profileDisplayName.textContent = displayName;
        }

        if (topbarName) {
            topbarName.textContent = displayName;
        }

        if (profileAvatar) {
            profileAvatar.textContent = initial;
        }

        if (topbarAvatar) {
            topbarAvatar.textContent = initial;
        }

    });

}


// Handle profile submission

if (profileForm) {

    profileForm.addEventListener("submit", (event) => {

        event.preventDefault();

        const name = profileName.value.trim();
        const phone = profilePhone.value.trim();
        const country = profileCountry.value;

        if (name.length < 2) {

            profileMessage.textContent =
                "Please enter a valid name.";

            profileMessage.style.color = "#ff8585";

            return;
        }

        if (phone && !/^[+0-9()\-\s]{7,20}$/.test(phone)) {

            profileMessage.textContent =
                "Please check your phone number.";

            profileMessage.style.color = "#ff8585";

            return;
        }

        const profilePreview = {
            name: name,
            phone: phone,
            country: country
        };

        console.log("Profile preview:", profilePreview);

        profileMessage.textContent =
            "Preview updated. Database connection is pending.";

        profileMessage.style.color = "#8ce8b0";

    });

}


// 6. LOGOUT BUTTON

const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {

    logoutBtn.addEventListener("click", (event) => {

        event.preventDefault();

        alert(
            "Authentication is not connected yet. " +
            "Real logout will be enabled after backend integration."
        );

    });

}


// 7. NOTIFICATION BUTTON

const notificationButton =
    document.querySelector(".icon-button");

if (notificationButton) {

    notificationButton.addEventListener("click", () => {

        alert(
            "Notifications will be available after notification integration."
        );

    });

}


// 8. DASHBOARD INITIALIZATION

document.addEventListener("DOMContentLoaded", () => {

    console.log(
        "SMART INVESTING dashboard initialized successfully."
    );

});

