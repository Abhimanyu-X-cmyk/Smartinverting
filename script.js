
/* =====================================
   SMART INVESTING
   REAL AUTHENTICATION - SUPABASE
===================================== */

// 1. ADD YOUR SUPABASE PROJECT DETAILS

const SUPABASE_URL = "YOUR_SUPABASE_PROJECT_URL";
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY";

// 2. LOAD SUPABASE

let supabaseClient = null;

function loadSupabase() {
    return new Promise((resolve, reject) => {
        if (window.supabase) {
            initializeSupabase();
            resolve();
            return;
        }

        const script = document.createElement("script");
        script.src =
            "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";

        script.onload = () => {
            initializeSupabase();
            resolve();
        };

        script.onerror = () => {
            reject(new Error("Could not load authentication service."));
        };

        document.head.appendChild(script);
    });
}

function initializeSupabase() {
    if (
        SUPABASE_URL === "YOUR_SUPABASE_PROJECT_URL" ||
        SUPABASE_ANON_KEY === "YOUR_SUPABASE_ANON_KEY"
    ) {
        throw new Error("Add your Supabase project URL and anon key first.");
    }

    supabaseClient = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_ANON_KEY
    );
}

// 3. HTML ELEMENTS

const loginSection = document.getElementById("loginSection");
const registerSection = document.getElementById("registerSection");
const forgotSection = document.getElementById("forgotSection");

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const forgotForm = document.getElementById("forgotForm");

// 4. SWITCH BETWEEN AUTH SCREENS

function showSection(section) {
    [loginSection, registerSection, forgotSection].forEach(item => {
        if (item) item.classList.remove("active");
    });

    if (section) section.classList.add("active");
}

document.querySelectorAll("[data-switch]").forEach(button => {
    button.addEventListener("click", () => {
        const target = button.dataset.switch;

        if (target === "login") showSection(loginSection);
        if (target === "register") showSection(registerSection);
        if (target === "forgot") showSection(forgotSection);
    });
});

// 5. DISPLAY MESSAGES

function showMessage(elementId, message, type = "info") {
    const element = document.getElementById(elementId);

    if (!element) return;

    element.textContent = message;
    element.className = "form-message " + type;
}

function clearMessages() {
    document.querySelectorAll(".form-message").forEach(element => {
        element.textContent = "";
        element.className = "form-message";
    });
}

// 6. BUTTON LOADING STATE

function setLoading(button, loading, normalText) {
    if (!button) return;

    button.disabled = loading;
    button.textContent = loading ? "Please wait..." : normalText;
}

// 7. REGISTRATION

registerForm?.addEventListener("submit", async event => {
    event.preventDefault();
    clearMessages();

    const button = registerForm.querySelector('button[type="submit"]');

    const fullName =
        document.getElementById("fullName").value.trim();

    const email =
        document.getElementById("registerEmail").value.trim();

    const password =
        document.getElementById("registerPassword").value;

    const confirmPassword =
        document.getElementById("confirmPassword").value;

    const acceptedTerms =
        document.getElementById("acceptTerms").checked;

    if (!fullName || !email || !password || !confirmPassword) {
        showMessage("registerMessage", "Please complete all fields.", "error");
        return;
    }

    if (password.length < 12) {
        showMessage(
            "registerMessage",
            "Password must contain at least 12 characters.",
            "error"
        );
        return;
    }

    if (password !== confirmPassword) {
        showMessage("registerMessage", "Passwords do not match.", "error");
        return;
    }

    if (!acceptedTerms) {
        showMessage(
            "registerMessage",
            "Please accept the terms to continue.",
            "error"
        );
        return;
    }

    try {
        setLoading(button, true, "Create Account");

        const { data, error } = await supabaseClient.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: fullName
                }
            }
        });

        if (error) throw error;

        showMessage(
            "registerMessage",
            data.session
                ? "Account created successfully. You can now log in."
                : "Registration received. Check your email to confirm your account.",
            "success"
        );

        registerForm.reset();

    } catch (error) {
        showMessage("registerMessage", error.message, "error");
    } finally {
        setLoading(button, false, "Create Account");
    }
});

// 8. LOGIN

loginForm?.addEventListener("submit", async event => {
    event.preventDefault();
    clearMessages();

    const button = loginForm.querySelector('button[type="submit"]');

    const email =
        document.getElementById("loginEmail").value.trim();

    const password =
        document.getElementById("loginPassword").value;

    if (!email || !password) {
        showMessage("loginMessage", "Enter your email and password.", "error");
        return;
    }

    try {
        setLoading(button, true, "Sign In");

        const { data, error } =
            await supabaseClient.auth.signInWithPassword({
                email,
                password
            });

        if (error) throw error;

        showMessage(
            "loginMessage",
            "Login successful. Your account is authenticated.",
            "success"
        );

        // Dashboard will be connected in the next development stage.

    } catch (error) {
        showMessage("loginMessage", error.message, "error");
    } finally {
        setLoading(button, false, "Sign In");
    }
});

// 9. FORGOT PASSWORD

forgotForm?.addEventListener("submit", async event => {
    event.preventDefault();
    clearMessages();

    const button = forgotForm.querySelector('button[type="submit"]');

    const email =
        document.getElementById("forgotEmail").value.trim();

    if (!email) {
        showMessage("forgotMessage", "Enter your email address.", "error");
        return;
    }

    try {
        setLoading(button, true, "Send Reset Link");

        const { error } =
            await supabaseClient.auth.resetPasswordForEmail(email, {
                redirectTo: window.location.origin
            });

        if (error) throw error;

        showMessage(
            "forgotMessage",
            "If the account exists, a password reset email will be sent.",
            "success"
        );

    } catch (error) {
        showMessage("forgotMessage", error.message, "error");
    } finally {
        setLoading(button, false, "Send Reset Link");
    }
});

// 10. START AUTHENTICATION

(async function startApp() {
    try {
        await loadSupabase();

        console.log("SMART INVESTING authentication initialized.");

    } catch (error) {
        console.error("Authentication setup error:", error);

        showMessage(
            "loginMessage",
            "Authentication is not configured yet. Check your Supabase settings.",
            "error"
        );
    }
})();
