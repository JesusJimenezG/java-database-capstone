// Header Component - Dynamic Role-Based Navigation

function renderHeader() {
    const headerDiv = document.getElementById("header");
    
    // Don't show role-based header on homepage
    if (window.location.pathname.endsWith("/")) {
        localStorage.removeItem("userRole");
        localStorage.removeItem("token");
        headerDiv.innerHTML = `
            <header class="header">
                <div class="logo-section">
                    <img src="./assets/images/logo/logo.png" alt="Hospital CRM Logo" class="logo-img">
                    <span class="logo-title">Hospital CMS</span>
                </div>
            </header>`;
        return;
    }
    
    // Get user role and authentication token
    const role = localStorage.getItem("userRole");
    const token = localStorage.getItem("token");
    
    // Check for invalid session - logged in roles must have token
    if ((role === "loggedPatient" || role === "admin" || role === "doctor") && !token) {
        localStorage.removeItem("userRole");
        alert("Session expired or invalid login. Please log in again.");
        window.location.href = "/";
        return;
    }
    
    // Initialize header content with logo
    let headerContent = `
        <header class="header">
            <div class="logo-section">
                <img src="../assets/images/logo/logo.png" alt="Hospital CRM Logo" class="logo-img">
                <span class="logo-title">Hospital CMS</span>
            </div>
            <nav>`;
    
    // Add role-specific navigation
    if (role === "admin") {
        headerContent += `
            <button id="addDocBtn" class="adminBtn" onclick="openModal('addDoctor')">Add Doctor</button>
            <a href="#" onclick="logout()">Logout</a>`;
    } else if (role === "doctor") {
        headerContent += `
            <button id="doctorHome" class="adminBtn" onclick="selectRole('doctor')">Home</button>
            <a href="#" onclick="logout()">Logout</a>`;
    } else if (role === "patient") {
        headerContent += `
            <button id="patientLogin" class="adminBtn">Login</button>
            <button id="patientSignup" class="adminBtn">Sign Up</button>`;
    } else if (role === "loggedPatient") {
        headerContent += `
            <button id="home" class="adminBtn" onclick="window.location.href='/pages/loggedPatientDashboard.html'">Home</button>
            <button id="patientAppointments" class="adminBtn" onclick="window.location.href='/pages/patientAppointments.html'">Appointments</button>
            <a href="#" onclick="logoutPatient()">Logout</a>`;
    }
    
    // Close navigation and header
    headerContent += `
            </nav>
        </header>`;
    
    // Inject header content into page
    headerDiv.innerHTML = headerContent;
    
    // Attach event listeners to dynamically created elements
    attachHeaderButtonListeners();
}

// Attach event listeners to header buttons
function attachHeaderButtonListeners() {
    // Patient Login Button
    const patientLoginBtn = document.getElementById("patientLogin");
    if (patientLoginBtn) {
        patientLoginBtn.addEventListener("click", function() {
            openModal('patientLogin');
        });
    }
    
    // Patient Signup Button  
    const patientSignupBtn = document.getElementById("patientSignup");
    if (patientSignupBtn) {
        patientSignupBtn.addEventListener("click", function() {
            openModal('patientSignup');
        });
    }
    
    // Add Doctor Button
    const addDocBtn = document.getElementById("addDocBtn");
    if (addDocBtn) {
        addDocBtn.addEventListener("click", function() {
            openModal('addDoctor');
        });
    }
    
    // Doctor Home Button
    const doctorHomeBtn = document.getElementById("doctorHome");
    if (doctorHomeBtn) {
        doctorHomeBtn.addEventListener("click", function() {
            selectRole('doctor');
        });
    }
    
    // Patient Home Button
    const homeBtn = document.getElementById("home");
    if (homeBtn) {
        homeBtn.addEventListener("click", function() {
            window.location.href = '/pages/loggedPatientDashboard.html';
        });
    }
    
    // Patient Appointments Button
    const appointmentsBtn = document.getElementById("patientAppointments");
    if (appointmentsBtn) {
        appointmentsBtn.addEventListener("click", function() {
            window.location.href = '/pages/patientAppointments.html';
        });
    }
}

// Logout function - removes all session data
function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("userRole");
    window.location.href = "/";
}

// Patient logout - keeps patient role for login/signup display
function logoutPatient() {
    localStorage.removeItem("token");
    localStorage.setItem("userRole", "patient");
    window.location.href = "/pages/patientDashboard.html";
}

// Initialize header when page loads
document.addEventListener('DOMContentLoaded', function() {
    renderHeader();
});

// Also call renderHeader directly for compatibility
renderHeader();
   
