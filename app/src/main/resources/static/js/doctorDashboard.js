// Doctor Dashboard - Appointment Management Interface

// Import Required Modules
import { getAllAppointments } from './services/appointmentRecordService.js';
import { createPatientRow } from './components/patientRows.js';

// Initialize Global Variables
let appointmentTableBody;
let selectedDate;
let token;
let patientName = null;

// Initialize variables on page load
function initializeGlobalVariables() {
    // Get table body reference
    appointmentTableBody = document.getElementById('patientTableBody');
    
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
    if (searchBar) {
        searchBar.addEventListener('input', function(event) {
            const searchValue = event.target.value.trim();
            
            // Update patientName filter
            if (searchValue !== '') {
                patientName = searchValue;
            } else {
                patientName = null;
            }
            
            // Reload appointments with updated filter
            loadAppointments();
        });
    }
}

// Bind Event Listeners to Filter Controls
function bindFilterControls() {
    // "Today's Appointments" button
    const todayButton = document.getElementById('todayButton');
    if (todayButton) {
        todayButton.addEventListener('click', function() {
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
    }
    
    // Date picker event listener
    const datePicker = document.getElementById('datePicker');
    if (datePicker) {
        // Set initial value to today
        datePicker.value = selectedDate;
        
        datePicker.addEventListener('change', function(event) {
            // Update selectedDate with new value
            selectedDate = event.target.value;
            
            // Reload appointments for selected date
            loadAppointments();
        });
    }
}

// Load Appointments Function
async function loadAppointments() {
    try {
        // Verify authentication token exists
        if (!token) {
            console.error('No authentication token found');
            displayErrorRow('Session expired. Please log in again.');
            return;
        }
        
        // Verify table body exists
        if (!appointmentTableBody) {
            console.error('Appointment table body not found');
            return;
        }
        
        // Show loading state
        appointmentTableBody.innerHTML = '<tr><td colspan="5" class="text-center">Loading appointments...</td></tr>';
        
        // Fetch appointments using service function
        const appointments = await getAllAppointments(selectedDate, patientName, token);
        
        // Clear existing content
        appointmentTableBody.innerHTML = '';
        
        // Check if appointments were found
        if (!appointments || appointments.length === 0) {
            // Display no appointments message
            const noAppointmentsRow = document.createElement('tr');
            noAppointmentsRow.innerHTML = `
                <td colspan="5" class="text-center no-appointments">
                    No appointments found for ${selectedDate === new Date().toISOString().split('T')[0] ? 'today' : 'the selected date'}.
                </td>
            `;
            appointmentTableBody.appendChild(noAppointmentsRow);
            return;
        }
        
        // Process and display appointments
        appointments.forEach(appointment => {
            try {
                // Extract patient details from appointment
                const patient = {
                    id: appointment.patientId || appointment.id,
                    name: appointment.patientName || appointment.name,
                    phone: appointment.patientPhone || appointment.phone || appointment.mobile,
                    email: appointment.patientEmail || appointment.email,
                    appointmentTime: appointment.appointmentTime || appointment.time,
                    appointmentDate: appointment.appointmentDate || appointment.date,
                    status: appointment.status || 'Scheduled'
                };
                
                // Create patient row using imported component
                const patientRow = createPatientRow(patient);
                
                // Append row to table body
                if (patientRow) {
                    appointmentTableBody.appendChild(patientRow);
                }
                
            } catch (rowError) {
                console.error('Error creating patient row:', rowError, appointment);
            }
        });
        
    } catch (error) {
        console.error('Error loading appointments:', error);
        displayErrorRow('Error loading appointments. Please try again later.');
    }
}

// Utility function to display error messages
function displayErrorRow(message) {
    if (appointmentTableBody) {
        appointmentTableBody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center error-message">
                    ${message}
                </td>
            </tr>
        `;
    }
}

// Initialize Doctor Dashboard on Page Load
document.addEventListener('DOMContentLoaded', function() {
    // Initialize global variables
    initializeGlobalVariables();
    
    // Verify authentication
    if (!token) {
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
    loadAppointments();
});

// Export functions for potential use in other modules
export { loadAppointments, initializeGlobalVariables };

// Global function for refreshing appointments (can be called from other components)
window.refreshAppointments = function() {
    loadAppointments();
};
