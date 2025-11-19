import { openModal } from './modals.js';

function renderHeader() {
    const headerDiv = document.getElementById("header");
    if (!headerDiv) return;

    // Check current page. Don't show role-based header on homepage (index.html)
    // Assuming homepage is "/" or "/index.html"
    if (window.location.pathname === "/" || window.location.pathname.endsWith("/index.html")) {
        // Clear session on homepage visit as per hint
        localStorage.removeItem("userRole");
        localStorage.removeItem("token");
        // We might want to render a simple default header or nothing.
        // The prompt says "We don’t want to show the role-based header on the homepage".
        // But index.html has <div id="header"></div>.
        // I'll leave it empty or render a generic brand header if needed. 
        // For now, I'll just return or render a basic logo.
        headerDiv.innerHTML = `
            <header class="header">
                <div class="logo-section">
                    <img src="./assets/images/logo/logo.png" alt="Hospital CRM Logo" class="logo-img">
                    <span class="logo-title">Hospital CMS</span>
                </div>
            </header>
        `;
        return;
    }

    const role = localStorage.getItem("userRole");
    const token = localStorage.getItem("token");

    // Check invalid session
    if ((role === "loggedPatient" || role === "admin" || role === "doctor") && !token) {
        localStorage.removeItem("userRole");
        alert("Session expired or invalid login. Please log in again.");
        window.location.href = "/";
        return;
    }

    let headerContent = `<header class="header">
        <a href="/" class="logo-link">
            <img src="../assets/images/logo/logo.png" alt="Hospital CRM Logo" class="logo-img">
            <span class="logo-title">Hospital CMS</span>
        </a>
        <nav>`;

    if (role === "admin") {
        headerContent += `
            <button id="addDocBtn" class="adminBtn" style="margin-right: 15px; padding: 8px 16px; background: #015c5d; color: white; border: none; border-radius: 5px; cursor: pointer;">Add Doctor</button>
            <a href="#" id="logoutBtn" class="doctorHeader">Logout</a>`;
    } else if (role === "doctor") {
        headerContent += `
            <span style="margin-right: 15px;">Welcome, Doctor</span>
            <a href="#" id="logoutBtn" class="doctorHeader">Logout</a>`;
    } else if (role === "patient") {
        // Not logged in patient viewing the dashboard?
        // The prompt says: patient ➜ Show "Login" and "Sign Up"
        headerContent += `
            <a href="#" id="patientLogin" class="doctorHeader" style="margin-right: 15px;">Login</a>
            <a href="#" id="patientSignup" class="doctorHeader">Sign Up</a>`;
    } else if (role === "loggedPatient") {
        headerContent += `
            <a href="/pages/loggedPatientDashboard.html" class="doctorHeader" style="margin-right: 15px;">Home</a>
            <a href="/pages/patientAppointments.html" class="doctorHeader" style="margin-right: 15px;">Appointments</a>
            <a href="#" id="logoutBtn" class="doctorHeader">Logout</a>`;
    } else {
        // Fallback
        headerContent += `<a href="/" class="doctorHeader">Home</a>`;
    }

    headerContent += `</nav></header>`;

    headerDiv.innerHTML = headerContent;
    attachHeaderButtonListeners();
}

function attachHeaderButtonListeners() {
    const addDocBtn = document.getElementById("addDocBtn");
    if (addDocBtn) {
        addDocBtn.addEventListener("click", () => {
            openModal('addDoctor');
        });
    }

    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) {
        logoutBtn.addEventListener("click", (e) => {
            e.preventDefault();
            logout();
        });
    }

    const patientLoginBtn = document.getElementById("patientLogin");
    if (patientLoginBtn) {
        patientLoginBtn.addEventListener("click", (e) => {
            e.preventDefault();
            openModal('patientLogin');
        });
    }

    const patientSignupBtn = document.getElementById("patientSignup");
    if (patientSignupBtn) {
        patientSignupBtn.addEventListener("click", (e) => {
            e.preventDefault();
            openModal('patientSignup');
        });
    }
}

function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("userRole");
    window.location.href = "/";
}

function logoutPatient() {
    localStorage.removeItem("token");
    localStorage.setItem("userRole", "patient");
    window.location.href = "/pages/patientDashboard.html";
}

// Make functions global if needed or just run renderHeader
window.logout = logout;
window.logoutPatient = logoutPatient;

// Run on load
document.addEventListener("DOMContentLoaded", renderHeader);
