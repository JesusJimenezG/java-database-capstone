// Doctor Dashboard - Appointment Management Interface

// Import Required Modules
import { getAllAppointments, getDoctorAppointments } from './services/appointmentRecordService.js';

// Initialize Global Variables
let selectedDate;
let token;
let patientName = null;

// Initialize variables on page load
function initializeGlobalVariables() {
    // Initialize selectedDate to today's date in YYYY-MM-DD format
    const today = new Date();
    selectedDate = today.toISOString().split('T')[0];

    // Get authentication token from localStorage
    token = localStorage.getItem('token');

    // Initialize patient name filter
    patientName = null;
}

// Setup Search Bar Functionality
function setupSearchBar() {
    const searchBar = document.getElementById('searchBar');
    const searchBtn = document.getElementById('searchBtn');

    console.log('Setting up search bar. Search button found:', !!searchBtn);

    if (searchBar && searchBtn) {
        // Function to perform search
        const performSearch = () => {
            const searchValue = searchBar.value.trim();
            console.log('Performing search for:', searchValue);

            // Update patientName filter
            if (searchValue !== '') {
                patientName = searchValue;
            } else {
                patientName = null;
            }

            // Reload appointments with updated filter
            loadAppointments();
        };

        // Search button click event
        searchBtn.addEventListener('click', performSearch);
        console.log('Search button click listener attached');

        // Also allow Enter key to trigger search
        searchBar.addEventListener('keypress', function (event) {
            if (event.key === 'Enter') {
                performSearch();
            }
        });
    } else {
        console.error('Search bar or button not found!');
    }
}

// Bind Event Listeners to Filter Controls
function bindFilterControls() {
    console.log('Binding filter controls...');

    // "Today's Appointments" button
    const todayButton = document.getElementById('todayButton');
    console.log('Today button found:', !!todayButton);

    if (todayButton) {
        todayButton.addEventListener('click', function () {
            console.log('Today button clicked');
            // Reset selectedDate to today
            const today = new Date();
            selectedDate = today.toISOString().split('T')[0];

            // Update date picker UI to reflect today's date
            const datePicker = document.getElementById('datePicker');
            if (datePicker) {
                datePicker.value = selectedDate;
            }

            // Reload appointments for today
            loadAppointments();
        });
        console.log('Today button listener attached');
    }

    // Date picker event listener
    const datePicker = document.getElementById('datePicker');
    console.log('Date picker found:', !!datePicker);

    if (datePicker) {
        // Set initial value to today
        datePicker.value = selectedDate;

        datePicker.addEventListener('change', function (event) {
            console.log('Date changed to:', event.target.value);
            // Update selectedDate with new value
            selectedDate = event.target.value;

            // Reload appointments for selected date
            loadAppointments();
        });
        console.log('Date picker listener attached');
    }
}

// Load Appointments Function
async function loadAppointments() {
    try {
        // Verify authentication token exists
        if (!token) {
            console.error('No authentication token found');
            displayErrorRow('Session expired. Please log in again.', 'todayTableBody');
            displayErrorRow('Session expired. Please log in again.', 'previousTableBody');
            return;
        }

        // Show loading state in both tables
        const todayTableBody = document.getElementById('todayTableBody');
        const previousTableBody = document.getElementById('previousTableBody');

        if (!todayTableBody || !previousTableBody) {
            console.error('Table bodies not found');
            return;
        }

        todayTableBody.innerHTML = '<tr><td colspan="6" class="text-center">Loading appointments...</td></tr>';
        previousTableBody.innerHTML = '<tr><td colspan="7" class="text-center">Loading appointments...</td></tr>';

        // Get today's date for comparison
        const today = new Date().toISOString().split('T')[0];

        // Fetch today's appointments
        console.log('Fetching today\'s appointments for date:', today);
        const todayResponse = await getAllAppointments(today, patientName, token);
        console.log('Today\'s API Response:', todayResponse);

        // Fetch previous appointments using new endpoint (all doctor appointments)
        // Then filter client-side to past N days and optional patient name
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        console.log('Fetching all doctor appointments to derive previous ones');
        const doctorAllResponse = await getDoctorAppointments(token);
        console.log('Doctor All Appointments API Response:', doctorAllResponse);

        // Clear existing content
        todayTableBody.innerHTML = '';
        previousTableBody.innerHTML = '';

        // Process today's appointments
        const todayAppointments = extractAppointments(todayResponse);
        console.log('Extracted today\'s appointments:', todayAppointments);

        if (todayAppointments.length === 0) {
            todayTableBody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center no-appointments">
                        No appointments scheduled for today${patientName ? ` for patient "${patientName}"` : ''}.
                    </td>
                </tr>
            `;
        } else {
            todayAppointments.forEach(appointment => {
                const row = createAppointmentRow(appointment, false);
                if (row) todayTableBody.appendChild(row);
            });
        }

        // Process previous appointments: all past appointments
        const now = new Date();
        let previousAppointments = extractAppointments(doctorAllResponse)
            .filter(a => {
                const at = new Date(a.appointmentTime || a.time);
                if (isNaN(at.getTime())) return false;
                return at < now; // all past appointments
            });

        // Optional patient name filtering on client-side when using doctor endpoint
        if (patientName && patientName.trim() !== '') {
            const nameLC = patientName.trim().toLowerCase();
            previousAppointments = previousAppointments.filter(a => {
                const n = (a.patient && a.patient.name) || a.patientName || '';
                return n.toLowerCase().includes(nameLC);
            });
        }

        // Sort previous appointments descending by time (most recent first)
        previousAppointments.sort((a, b) => new Date(b.appointmentTime || b.time) - new Date(a.appointmentTime || a.time));
        console.log('Filtered previous appointments:', previousAppointments);

        if (previousAppointments.length === 0) {
            previousTableBody.innerHTML = `
                <tr>
                    <td colspan="7" class="text-center no-appointments">
                        No previous appointments found${patientName ? ` for patient "${patientName}"` : ''}.
                    </td>
                </tr>
            `;
        } else {
            previousAppointments.forEach(appointment => {
                const row = createAppointmentRow(appointment, true);
                if (row) previousTableBody.appendChild(row);
            });
        }

    } catch (error) {
        console.error('Error loading appointments:', error);
        displayErrorRow('Error loading appointments. Please try again later.', 'todayTableBody');
        displayErrorRow('Error loading appointments. Please try again later.', 'previousTableBody');
    }
}

// Extract appointments array from API response
function extractAppointments(response) {
    if (Array.isArray(response)) {
        return response;
    } else if (response && response.appointments && Array.isArray(response.appointments)) {
        return response.appointments;
    } else if (response && response.data && Array.isArray(response.data)) {
        return response.data;
    }
    return [];
}

// Create appointment row with proper patient data parsing
function createAppointmentRow(appointment, includeDateColumn) {
    try {
        console.log('Creating row for appointment:', appointment);

        // Extract patient data from the nested patient object
        const patient = appointment.patient || {};
        const patientId = patient.id || appointment.patientId || 'N/A';
        const patientName = patient.name || appointment.patientName || 'N/A';
        const patientPhone = patient.mobile || patient.phone || appointment.patientPhone || 'N/A';
        const patientEmail = patient.email || appointment.patientEmail || 'N/A';

        // Extract appointment details
        const appointmentId = appointment.id || appointment.appointmentId;
        const doctorId = appointment.doctor?.id || appointment.doctorId;
        const appointmentTime = appointment.appointmentTime || appointment.time;

        // Format time
        let timeDisplay = 'N/A';
        if (appointmentTime) {
            const dateTime = new Date(appointmentTime);
            timeDisplay = dateTime.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
            });
        }

        // Format date for previous appointments
        let dateDisplay = '';
        if (includeDateColumn && appointmentTime) {
            const dateTime = new Date(appointmentTime);
            dateDisplay = dateTime.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
            });
        }

        const tr = document.createElement('tr');

        if (includeDateColumn) {
            // Previous appointments table (with date column)
            tr.innerHTML = `
                <td class="patient-id">${patientId}</td>
                <td>${patientName}</td>
                <td>${patientPhone}</td>
                <td>${patientEmail}</td>
                <td>${dateDisplay}</td>
                <td>${timeDisplay}</td>
                <td><img src="/assets/images/addPrescriptionIcon/addPrescription.png" alt="addPrescriptionIcon" class="prescription-btn" data-id="${patientId}"></img></td>
            `;
        } else {
            // Today's appointments table (without date column)
            tr.innerHTML = `
                <td class="patient-id">${patientId}</td>
                <td>${patientName}</td>
                <td>${patientPhone}</td>
                <td>${patientEmail}</td>
                <td>${timeDisplay}</td>
                <td><img src="/assets/images/addPrescriptionIcon/addPrescription.png" alt="addPrescriptionIcon" class="prescription-btn" data-id="${patientId}"></img></td>
            `;
        }

        // Attach event listeners
        const patientIdCell = tr.querySelector('.patient-id');
        if (patientIdCell) {
            patientIdCell.addEventListener('click', () => {
                window.location.href = `/pages/patientRecord.html?id=${patientId}&doctorId=${doctorId}`;
            });
        }

        const prescriptionBtn = tr.querySelector('.prescription-btn');
        if (prescriptionBtn) {
            prescriptionBtn.addEventListener('click', () => {
                window.location.href = `/pages/addPrescription.html?appointmentId=${appointmentId}&patientName=${encodeURIComponent(patientName)}`;
            });
        }

        return tr;

    } catch (error) {
        console.error('Error creating appointment row:', error, appointment);
        return null;
    }
}

// Utility function to display error messages
function displayErrorRow(message, tableBodyId) {
    const tableBody = document.getElementById(tableBodyId);
    if (tableBody) {
        const colspan = tableBodyId === 'todayTableBody' ? '6' : '7';
        tableBody.innerHTML = `
            <tr>
                <td colspan="${colspan}" class="text-center error-message">
                    ${message}
                </td>
            </tr>
        `;
    }
}


// Initialize Doctor Dashboard on Page Load
document.addEventListener('DOMContentLoaded', function () {
    console.log('Doctor Dashboard: DOMContentLoaded event fired');

    // Initialize global variables
    initializeGlobalVariables();
    console.log('Global variables initialized. Token:', !!token, 'Selected date:', selectedDate);

    // Verify authentication
    if (!token) {
        console.error('No token found, redirecting to login');
        alert('Session expired. Please log in again.');
        window.location.href = '/';
        return;
    }

    // Setup event listeners
    setupSearchBar();
    bindFilterControls();

    // Call renderContent if it exists (for UI layout)
    if (typeof renderContent === 'function') {
        renderContent();
    }

    // Load today's appointments by default
    console.log('Loading initial appointments...');
    loadAppointments();
});

// Export functions for potential use in other modules
export { loadAppointments, initializeGlobalVariables };

// Global function for refreshing appointments (can be called from other components)
window.refreshAppointments = function () {
    loadAppointments();
};
