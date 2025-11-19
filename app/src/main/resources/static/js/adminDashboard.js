// Admin Dashboard - Doctor Management Interface

// Import Required Modules
import { openModal } from './components/modals.js';
import { getDoctors, filterDoctors, saveDoctor } from './services/doctorServices.js';
import { createDoctorCard } from './components/doctorCard.js';

// Initialize Admin Dashboard
document.addEventListener('DOMContentLoaded', function () {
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

    // Search button - triggers backend query
    const searchBtn = document.getElementById('searchBtn');
    if (searchBtn) {
        console.log('Search button found, attaching event listener');
        searchBtn.addEventListener('click', performSearch);
    } else {
        console.error('Search button not found!');
    }

    // Allow Enter key to trigger search
    const searchBar = document.getElementById('searchBar');
    if (searchBar) {
        searchBar.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }

    // Filter dropdowns - client-side filtering
    const timeFilter = document.getElementById('filterTime');
    if (timeFilter) {
        timeFilter.addEventListener('change', applyClientSideFilters);
    }

    const specialtyFilter = document.getElementById('filterSpecialty');
    if (specialtyFilter) {
        specialtyFilter.addEventListener('change', applyClientSideFilters);
    }
}

// Store the current dataset
let currentDoctors = [];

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

        // Store the current dataset
        currentDoctors = doctors;

        // Populate specialty filter
        populateSpecialtyFilter(doctors);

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

// Perform backend search
async function performSearch() {
    console.log('performSearch called');
    try {
        const searchValue = document.getElementById('searchBar')?.value.trim() || '';
        const timeValue = document.getElementById('filterTime')?.value || '';
        const specialtyValue = document.getElementById('filterSpecialty')?.value || '';

        console.log('Search params:', { searchValue, timeValue, specialtyValue });

        // Show loading state
        const contentDiv = document.getElementById("content");
        if (!contentDiv) return;
        contentDiv.innerHTML = '<div class="loading">Searching...</div>';

        // Fetch filtered results from backend
        const result = await filterDoctors(searchValue, timeValue, specialtyValue);
        const doctors = result.doctors || [];

        // Update current dataset
        currentDoctors = doctors;

        // Clear content area
        contentDiv.innerHTML = "";

        // Display results or no match message
        if (doctors.length === 0) {
            contentDiv.innerHTML = '<div class="no-results">No doctors found matching your criteria.</div>';
        } else {
            renderDoctorCards(doctors);
        }

    } catch (error) {
        console.error('Error searching doctors:', error);
        const contentDiv = document.getElementById("content");
        if (contentDiv) {
            contentDiv.innerHTML = '<div class="error">Error searching doctors. Please try again.</div>';
        }
    }
}

// Apply client-side filters to current dataset
function applyClientSideFilters() {
    const timeValue = document.getElementById('filterTime')?.value || '';
    const specialtyValue = document.getElementById('filterSpecialty')?.value || '';

    let filteredDoctors = [...currentDoctors];

    // Filter by specialty
    if (specialtyValue) {
        filteredDoctors = filteredDoctors.filter(doctor =>
            doctor.specialty && doctor.specialty.toLowerCase() === specialtyValue.toLowerCase()
        );
    }

    // Filter/Sort by time (AM/PM)
    if (timeValue) {
        filteredDoctors = filteredDoctors.filter(doctor => {
            if (!doctor.availableTimes || !Array.isArray(doctor.availableTimes)) {
                return false;
            }

            return doctor.availableTimes.some(time => {
                const hour = parseInt(time.split(':')[0]);
                if (timeValue === 'AM') {
                    return hour < 12;
                } else if (timeValue === 'PM') {
                    return hour >= 12;
                }
                return true;
            });
        });
    }

    // Render filtered results
    const contentDiv = document.getElementById("content");
    if (!contentDiv) return;

    contentDiv.innerHTML = "";

    if (filteredDoctors.length === 0) {
        contentDiv.innerHTML = '<div class="no-results">No doctors found matching your filters.</div>';
    } else {
        renderDoctorCards(filteredDoctors);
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
window.adminAddDoctor = async function () {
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
            specialty: document.getElementById('specialization')?.value, // Changed from doctorSpecialty to specialization
            email: document.getElementById('doctorEmail')?.value,
            password: document.getElementById('doctorPassword')?.value,
            mobile: document.getElementById('doctorPhone')?.value, // Changed from doctorMobile to doctorPhone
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
        const submitBtn = document.getElementById('saveDoctorBtn'); // Changed from addDoctorSubmit to saveDoctorBtn
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Adding Doctor...';
        }

        // Send POST request using saveDoctor
        const result = await saveDoctor(doctorData, token);

        // Handle response
        if (result.success) {
            // Success: close modal, show message, refresh list
            document.getElementById('modal').style.display = 'none'; // Close modal manually or use closeModal if available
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
        const submitBtn = document.getElementById('saveDoctorBtn');
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Save';
        }
    }
};

// Utility function to populate specialty filter dropdown
function populateSpecialtyFilter(doctors) {
    const specialtyFilter = document.getElementById('filterSpecialty');
    if (!specialtyFilter) return;

    // Get unique specialties
    const specialties = [...new Set(doctors.map(d => d.specialty).filter(Boolean))];

    // Clear existing options except the first one
    specialtyFilter.innerHTML = '<option value="">Filter by Specialty</option>';

    // Add specialty options
    specialties.sort().forEach(specialty => {
        const option = document.createElement('option');
        option.value = specialty;
        option.textContent = specialty.charAt(0).toUpperCase() + specialty.slice(1);
        specialtyFilter.appendChild(option);
    });
}

// Utility function to collect availability times
function collectAvailabilityTimes() {
    const availability = [];
    const checkboxes = document.querySelectorAll('input[name="availability"]:checked');
    checkboxes.forEach((checkbox) => {
        availability.push(checkbox.value);
    });
    return availability;
}

// Export functions for potential use in other modules
export { loadDoctorCards, renderDoctorCards, performSearch, applyClientSideFilters };
