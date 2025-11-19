import { openModal } from '../components/modals.js';
import { API_BASE_URL } from '../config/config.js';

const ADMIN_API = API_BASE_URL + '/admin/login';
const DOCTOR_API = API_BASE_URL + '/doctor/login';

window.onload = function () {
    const adminBtn = document.getElementById('adminBtn');
    if (adminBtn) {
        adminBtn.addEventListener('click', () => {
            const token = localStorage.getItem('token');
            const role = localStorage.getItem('userRole');
            if (token && role === 'admin') {
                window.selectRole('admin');
            } else {
                openModal('adminLogin');
            }
        });
    }

    const doctorBtn = document.getElementById('doctorBtn');
    if (doctorBtn) {
        doctorBtn.addEventListener('click', () => {
            const token = localStorage.getItem('token');
            const role = localStorage.getItem('userRole');
            if (token && role === 'doctor') {
                window.selectRole('doctor');
            } else {
                openModal('doctorLogin');
            }
        });
    }

    const patientBtn = document.getElementById('patientBtn');
    if (patientBtn) {
        patientBtn.addEventListener('click', () => {
            const token = localStorage.getItem('token');
            const role = localStorage.getItem('userRole');
            if (token && role === 'loggedPatient') {
                window.selectRole('loggedPatient');
            } else {
                // Redirect to patient dashboard for browsing/login
                window.selectRole('patient');
            }
        });
    }
};

window.adminLoginHandler = async function () {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const admin = { identifier: username, password };

    try {
        const response = await fetch(ADMIN_API, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(admin)
        });

        if (response.ok) {
            const data = await response.json();
            localStorage.setItem('token', data.token);
            window.selectRole('admin');
        } else {
            alert('Invalid credentials!');
        }
    } catch (error) {
        alert('Login failed: ' + error.message);
    }
};

window.doctorLoginHandler = async function () {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const doctor = { identifier: email, password };

    try {
        const response = await fetch(DOCTOR_API, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(doctor)
        });

        if (response.ok) {
            const data = await response.json();
            localStorage.setItem('token', data.token);
            window.selectRole('doctor');
        } else {
            alert('Invalid credentials!');
        }
    } catch (error) {
        console.error('Login error:', error);
        alert('Login failed: ' + error.message);
    }
};