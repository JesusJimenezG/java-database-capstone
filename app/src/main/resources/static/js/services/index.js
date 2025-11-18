// Index Service - Role Selection and Authentication

// Import Required Modules
import { openModal } from '../components/modals.js';
import { API_BASE_URL } from '../config/config.js';

// Define API endpoints
const ADMIN_API = API_BASE_URL + '/admin';
const DOCTOR_API = API_BASE_URL + '/doctor/login';

// Setup Button Event Listeners
window.onload = function () {
    // Select Admin and Doctor login buttons
    const adminBtn = document.getElementById('adminLogin');
    if (adminBtn) {
        adminBtn.addEventListener('click', () => {
            openModal('adminLogin');
        });
    }
    
    const doctorBtn = document.getElementById('doctorLogin');
    if (doctorBtn) {
        doctorBtn.addEventListener('click', () => {
            openModal('doctorLogin');
        });
    }

    // Also setup role selection buttons from index.html
    const adminRoleBtn = document.getElementById('adminBtn');
    if (adminRoleBtn) {
        adminRoleBtn.addEventListener('click', () => {
            selectRole('admin');
        });
    }

    const doctorRoleBtn = document.getElementById('doctorBtn');
    if (doctorRoleBtn) {
        doctorRoleBtn.addEventListener('click', () => {
            selectRole('doctor');
        });
    }

    const patientRoleBtn = document.getElementById('patientBtn');
    if (patientRoleBtn) {
        patientRoleBtn.addEventListener('click', () => {
            selectRole('patient');
        });
    }
};

// Global function for role selection (used by onclick handlers)
window.selectRole = function(role) {
    localStorage.setItem('userRole', role);
    
    // Redirect based on role
    switch(role) {
        case 'admin':
            window.location.href = '/templates/admin/adminDashboard.html';
            break;
        case 'doctor':
            window.location.href = '/templates/doctor/doctorDashboard.html';
            break;
        case 'patient':
            window.location.href = '/pages/patientDashboard.html';
            break;
        default:
            console.error('Unknown role:', role);
    }
};

// Implement Admin Login Handler
window.adminLoginHandler = async function() {
    try {
        // Step 1: Get the entered username and password from input fields
        const username = document.getElementById('adminUsername')?.value;
        const password = document.getElementById('adminPassword')?.value;
        
        if (!username || !password) {
            alert('Please enter both username and password.');
            return;
        }

        // Step 2: Create an admin object with these credentials
        const admin = { username, password };

        // Step 3: Use fetch() to send a POST request to the ADMIN_API endpoint
        const response = await fetch(ADMIN_API, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json' 
            },
            body: JSON.stringify(admin)
        });

        // Step 4: Handle the response
        if (response.ok) {
            // Parse the JSON response to get the token
            const data = await response.json();
            
            // Store the token in localStorage
            localStorage.setItem('token', data.token);
            
            // Call selectRole('admin') to proceed with admin-specific behavior
            selectRole('admin');
        } else {
            // Step 5: If login fails or credentials are invalid
            alert('Invalid credentials! Please check your username and password.');
        }

    } catch (error) {
        // Step 6: Handle network or server errors
        console.error('Admin login error:', error);
        alert('Login failed. Please check your network connection and try again.');
    }
};

// Implement Doctor Login Handler
window.doctorLoginHandler = async function() {
    try {
        // Step 1: Get the entered email and password from input fields
        const email = document.getElementById('doctorEmail')?.value;
        const password = document.getElementById('doctorPassword')?.value;
        
        if (!email || !password) {
            alert('Please enter both email and password.');
            return;
        }

        // Step 2: Create a doctor object with these credentials
        const doctor = { email, password };

        // Step 3: Use fetch() to send a POST request to the DOCTOR_API endpoint
        const response = await fetch(DOCTOR_API, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json' 
            },
            body: JSON.stringify(doctor)
        });

        // Step 4: Handle the response
        if (response.ok) {
            // Parse the JSON response to get the token
            const data = await response.json();
            
            // Store the token in localStorage
            localStorage.setItem('token', data.token);
            
            // Call selectRole('doctor') to proceed with doctor-specific behavior
            selectRole('doctor');
        } else {
            // Step 5: If login fails
            alert('Invalid credentials! Please check your email and password.');
        }

    } catch (error) {
        // Step 6: Handle errors gracefully
        console.error('Doctor login error:', error);
        alert('Login failed. Please check your network connection and try again.');
    }
};

// Patient Login Handler (for completeness)
window.patientLoginHandler = async function() {
    try {
        const email = document.getElementById('patientEmailLogin')?.value;
        const password = document.getElementById('patientPasswordLogin')?.value;
        
        if (!email || !password) {
            alert('Please enter both email and password.');
            return;
        }

        const patient = { email, password };

        const response = await fetch(API_BASE_URL + '/patient/login', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json' 
            },
            body: JSON.stringify(patient)
        });

        if (response.ok) {
            const data = await response.json();
            localStorage.setItem('token', data.token);
            localStorage.setItem('userRole', 'loggedPatient');
            window.location.href = '/pages/loggedPatientDashboard.html';
        } else {
            alert('Invalid credentials! Please check your email and password.');
        }

    } catch (error) {
        console.error('Patient login error:', error);
        alert('Login failed. Please check your network connection and try again.');
    }
};
