// Admin Dashboard - Doctor Management Interface

// Import Required Modules
import { openModal } from './components/modals.js';
import { getDoctors, filterDoctors, saveDoctor } from './services/doctorServices.js';
import { createDoctorCard } from './components/doctorCard.js';

// Initialize Admin Dashboard
document.addEventListener('DOMContentLoaded', function() {
    // Load doctor cards on page load
    loadDoctorCards();
    
    // Set up event bindings
    setupEventListeners();
});

// Event Binding
function setupEventListeners() {
    // Add Doctor button event
    const addDocBtn = document.getElementById('addDocBtn');
    if (addDocBtn) {
        addDocBtn.addEventListener('click', () => {
            openModal('addDoctor');
        });
    }
    
    // Search and filter event listeners
    const searchBar = document.getElementById('searchBar');
    if (searchBar) {
        searchBar.addEventListener('input', filterDoctorsOnChange);
    }
    
    const timeFilter = document.getElementById('timeFilter');
    if (timeFilter) {
        timeFilter.addEventListener('change', filterDoctorsOnChange);
    }
    
    const specialtyFilter = document.getElementById('specialtyFilter');
    if (specialtyFilter) {
        specialtyFilter.addEventListener('change', filterDoctorsOnChange);
    }
}

// Load Doctor Cards on Page Load
async function loadDoctorCards() {
    try {
        // Show loading state
        const contentDiv = document.getElementById("content");
        if (!contentDiv) {
            console.error('Content div not found');
            return;
        }
        
        contentDiv.innerHTML = '<div class="loading">Loading doctors...</div>';
        
        // Fetch all doctors from backend
        const doctors = await getDoctors();
        
        // Clear existing content
        contentDiv.innerHTML = "";
        
        // Render doctor cards
        renderDoctorCards(doctors);
        
    } catch (error) {
        console.error('Error loading doctor cards:', error);
        const contentDiv = document.getElementById("content");
        if (contentDiv) {
            contentDiv.innerHTML = '<div class="error">Failed to load doctors. Please refresh the page.</div>';
        }
    }
}

// Implement Search and Filter Logic
async function filterDoctorsOnChange() {
    try {
        // Gather current filter/search values
        const searchValue = document.getElementById('searchBar')?.value || '';
        const timeValue = document.getElementById('timeFilter')?.value || '';
        const specialtyValue = document.getElementById('specialtyFilter')?.value || '';
        
        // Fetch filtered results
        const result = await filterDoctors(searchValue, timeValue, specialtyValue);
        const doctors = result.doctors || [];
        
        // Clear content area
        const contentDiv = document.getElementById("content");
        if (!contentDiv) return;
        
        contentDiv.innerHTML = "";
        
        // Display results or no match message
        if (doctors.length === 0) {
            contentDiv.innerHTML = '<div class="no-results">No doctors found matching your criteria.</div>';
        } else {
            renderDoctorCards(doctors);
        }
        
    } catch (error) {
        console.error('Error filtering doctors:', error);
        const contentDiv = document.getElementById("content");
        if (contentDiv) {
            contentDiv.innerHTML = '<div class="error">Error filtering doctors. Please try again.</div>';
        }
    }
}

// Utility function to render doctor cards
function renderDoctorCards(doctors) {
    const contentDiv = document.getElementById("content");
    if (!contentDiv) {
        console.error('Content div not found');
        return;
    }
    
    // Clear existing content
    contentDiv.innerHTML = "";
    
    // Check if doctors array is valid
    if (!Array.isArray(doctors) || doctors.length === 0) {
        contentDiv.innerHTML = '<div class="no-results">No doctors available.</div>';
        return;
    }
    
    // Iterate through doctors and create cards
    doctors.forEach(doctor => {
        try {
            // Create doctor card using imported function
            const doctorCard = createDoctorCard(doctor);
            
            // Append card to content div
            contentDiv.appendChild(doctorCard);
            
        } catch (error) {
            console.error('Error creating doctor card:', error, doctor);
        }
    });
}

// Handle Add Doctor Modal - Global function for form submission
window.adminAddDoctor = async function() {
    try {
        // Verify that a valid login token exists
        const token = localStorage.getItem('token');
        if (!token) {
            alert('Session expired. Please log in again.');
            window.location.href = '/';
            return;
        }
        
        // Collect form data
        const doctorData = {
            name: document.getElementById('doctorName')?.value,
            specialty: document.getElementById('doctorSpecialty')?.value,
            email: document.getElementById('doctorEmail')?.value,
            password: document.getElementById('doctorPassword')?.value,
            mobile: document.getElementById('doctorMobile')?.value,
            availability: collectAvailabilityTimes()
        };
        
        // Validate required fields
        if (!doctorData.name || !doctorData.specialty || !doctorData.email || !doctorData.password) {
            alert('Please fill in all required fields.');
            return;
        }
        
        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(doctorData.email)) {
            alert('Please enter a valid email address.');
            return;
        }
        
        // Show loading state
        const submitBtn = document.getElementById('addDoctorSubmit');
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Adding Doctor...';
        }
        
        // Send POST request using saveDoctor
        const result = await saveDoctor(doctorData, token);
        
        // Handle response
        if (result.success) {
            // Success: close modal, show message, refresh list
            closeModal();
            alert('Doctor added successfully!');
            
            // Refresh the doctor list
            await loadDoctorCards();
            
        } else {
            // Failed: alert user with error message
            alert(`Failed to add doctor: ${result.message}`);
        }
        
    } catch (error) {
        console.error('Error adding doctor:', error);
        alert('An error occurred while adding the doctor. Please try again.');
    } finally {
        // Reset submit button
        const submitBtn = document.getElementById('addDoctorSubmit');
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Add Doctor';
        }
    }
};

// Utility function to collect availability times
function collectAvailabilityTimes() {
    const availability = [];
    
    // Collect checkbox values for doctor availability
    const timeSlots = ['09:00-10:00', '10:00-11:00', '11:00-12:00', 
                      '14:00-15:00', '15:00-16:00', '16:00-17:00'];
    
    timeSlots.forEach(slot => {
        const checkbox = document.getElementById(`time-${slot.replace(':', '-')}`);
        if (checkbox && checkbox.checked) {
            availability.push(slot);
        }
    });
    
    // Fallback: get from text input if checkboxes not found
    if (availability.length === 0) {
        const availabilityInput = document.getElementById('doctorAvailability');
        if (availabilityInput && availabilityInput.value) {
            return availabilityInput.value.split(',').map(time => time.trim());
        }
    }
    
    return availability;
}

// Utility function to close modal
function closeModal() {
    const modal = document.getElementById('modal');
    if (modal) {
        modal.style.display = 'none';
    }
    
    // Clear form data
    const form = document.querySelector('#modal form');
    if (form) {
        form.reset();
    }
}

// Global function for refreshing doctor list (can be called from other components)
window.refreshDoctorList = function() {
    loadDoctorCards();
};

// Export functions for potential use in other modules
export { loadDoctorCards, renderDoctorCards, filterDoctorsOnChange };
