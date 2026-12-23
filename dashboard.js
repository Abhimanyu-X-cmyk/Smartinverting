

document.addEventListener("DOMContentLoaded", () => {
  const sidebar = document.querySelector(".sidebar");
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.querySelectorAll(".sidebar a[href^='#']");
  const sections = document.querySelectorAll("main section[id]");
  const breadcrumb = document.querySelector(".breadcrumb strong");

  // Current date
  const dateElement = document.getElementById("currentDate");

  if (dateElement) {
    dateElement.textContent = new Date().toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  }

  // Mobile sidebar
  function closeSidebar() {
    if (sidebar) sidebar.classList.remove("active");
    if (menuToggle) menuToggle.setAttribute("aria-expanded", "false");
  }

  if (menuToggle && sidebar) {
    menuToggle.setAttribute("aria-expanded", "false");

    menuToggle.addEventListener("click", (event) => {
      event.stopPropagation();

      const isOpen = sidebar.classList.toggle("active");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    document.addEventListener("click", (event) => {
      if (
        window.innerWidth <= 900 &&
        sidebar.classList.contains("active") &&
        !sidebar.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        closeSidebar();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 900) closeSidebar();
    });
  }

  // Navigation and breadcrumb
  function setActiveSection(sectionId) {
    if (!sectionId) return;

    navLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === `#${sectionId}`;

      link.classList.toggle("active", isActive);

      if (isActive) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    const activeLink = document.querySelector(
      `.sidebar a[href="#${sectionId}"]`
    );

    if (breadcrumb && activeLink) {
      breadcrumb.textContent = activeLink.textContent.trim();
    }
  }

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const sectionId = link.getAttribute("href").slice(1);
      setActiveSection(sectionId);
      closeSidebar();
    });
  });

  // Support direct links such as dashboard.html#profile
  function handleHashChange() {
    const sectionId = window.location.hash.slice(1);

    if (sectionId && document.getElementById(sectionId)) {
      setActiveSection(sectionId);

      const target = document.getElementById(sectionId);

      setTimeout(() => {
        target.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      }, 100);
    }
  }

  handleHashChange();
  window.addEventListener("hashchange", handleHashChange);

  // Update active navigation while scrolling
  if ("IntersectionObserver" in window && sections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        const visibleSections = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              b.intersectionRatio - a.intersectionRatio
          );

        if (visibleSections.length) {
          setActiveSection(visibleSections[0].target.id);
        }
      },
      {
        root: null,
        rootMargin: "-15% 0px -65% 0px",
        threshold: [0, 0.1, 0.25, 0.5]
      }
    );

    sections.forEach((section) => observer.observe(section));
  }

  // Profile preview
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

    if (profileDisplayName) {
      profileDisplayName.textContent = name;
    }

    if (topbarName) {
      topbarName.textContent = name;
    }

    if (profileAvatar) {
      profileAvatar.textContent = initial;
    }

    if (topbarAvatar) {
      topbarAvatar.textContent = initial;
    }
  }

  if (profileName) {
    profileName.addEventListener("input", updateProfilePreview);
  }

  if (profileForm) {
    profileForm.addEventListener("submit", (event) => {
      event.preventDefault();

      updateProfilePreview();

      if (profileMessage) {
        profileMessage.textContent =
          "Preview updated. Connect a secure backend to save profile changes permanently.";
      }
    });
  }

  // Keep profile fields available for future backend integration
  [profilePhone, profileCountry].forEach((field) => {
    if (field) {
      field.addEventListener("input", () => {
        if (profileMessage) {
          profileMessage.textContent =
            "Changes are currently a preview and are not saved permanently.";
        }
      });
    }
  });

  // Notifications
  const notificationButton = document.querySelector(".icon-button");

  if (notificationButton) {
    notificationButton.addEventListener("click", () => {
      alert("You have no new notifications.");
    });
  }

  // Logout
  const logoutButton = document.getElementById("logoutBtn");

  if (logoutButton) {
    logoutButton.addEventListener("click", () => {
      const confirmLogout = confirm("Are you sure you want to log out?");

      if (confirmLogout) {
        window.location.href = "index.html";
      }
    });
  }

  updateProfilePreview();
});
