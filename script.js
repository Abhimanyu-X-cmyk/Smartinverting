
document.addEventListener("DOMContentLoaded", () => {

  const loginForm = document.getElementById("loginForm");
  const loginMessage = document.getElementById("loginMessage");

  const registerForm = document.getElementById("registerForm");
  const forgotForm = document.getElementById("forgotForm");

  // =====================================
  // LOGIN
  // =====================================

  if (loginForm) {

    loginForm.addEventListener("submit", (event) => {

      event.preventDefault();

      const emailInput = document.getElementById("loginEmail");
      const passwordInput = document.getElementById("loginPassword");

      const email = emailInput?.value.trim();
      const password = passwordInput?.value;

      if (!email || !password) {

        if (loginMessage) {
          loginMessage.textContent =
            "Please enter your email and password.";
        }

        return;
      }

      if (loginMessage) {
        loginMessage.textContent =
          "Welcome! Opening your workspace...";
      }

      // Store the entered customer details locally.
      sessionStorage.setItem("si_demo_login", "true");
      sessionStorage.setItem("si_demo_email", email);

      // Open dashboard.
      setTimeout(() => {
        window.location.href = "dashboard.html";
      }, 500);

    });

  }

  // =====================================
  // REGISTRATION
  // =====================================

  if (registerForm) {

    registerForm.addEventListener("submit", (event) => {

      event.preventDefault();

      const message = document.getElementById("registerMessage");

      if (message) {
        message.textContent =
          "Registration will be available soon. Please use Login to continue.";
      }

    });

  }

  // =====================================
  // FORGOT PASSWORD
  // =====================================

  if (forgotForm) {

    forgotForm.addEventListener("submit", (event) => {

      event.preventDefault();

      const message = document.getElementById("forgotMessage");

      if (message) {
        message.textContent =
          "Password recovery will be available soon.";
      }

    });

  }

});
