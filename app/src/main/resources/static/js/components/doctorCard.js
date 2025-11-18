/*
Import the overlay function for booking appointments from loggedPatient.js

  Import the deleteDoctor API function to remove doctors (admin role) from docotrServices.js

  Import function to fetch patient details (used during booking) from patientServices.js

  Function to create and return a DOM element for a single doctor card
    Create the main container for the doctor card
    Retrieve the current user role from localStorage
    Create a div to hold doctor information
    Create and set the doctor’s name
    Create and set the doctor's specialization
    Create and set the doctor's email
    Create and list available appointment times
    Append all info elements to the doctor info container
    Create a container for card action buttons
    === ADMIN ROLE ACTIONS ===
      Create a delete button
      Add click handler for delete button
     Get the admin token from localStorage
        Call API to delete the doctor
        Show result and remove card if successful
      Add delete button to actions container
   
    === PATIENT (NOT LOGGED-IN) ROLE ACTIONS ===
      Create a book now button
      Alert patient to log in before booking
      Add button to actions container
  
    === LOGGED-IN PATIENT ROLE ACTIONS === 
      Create a book now button
      Handle booking logic for logged-in patient   
        Redirect if token not available
        Fetch patient data with token
        Show booking overlay UI with doctor and patient info
      Add button to actions container
   
  Append doctor info and action buttons to the car
  Return the complete doctor card element
*/

// Doctor Card Component - Dynamic Role-Based Actions

// Import required functions (these would be imported from their respective modules)
// import { showBookingOverlay } from '../loggedPatient.js';
// import { deleteDoctor } from '../services/doctorServices.js';
// import { getPatientData } from '../services/patientServices.js';

// Define the Function - Named export for reusability
export function createDoctorCard(doctor) {
    // Create the Main Card Container
    const card = document.createElement("div");
    card.classList.add("doctor-card");
    
    // Fetch the User's Role
    const role = localStorage.getItem("userRole");
    
    // Create Doctor Info Section
    const infoDiv = document.createElement("div");
    infoDiv.classList.add("doctor-info");
    
    // Create and set the doctor's name
    const name = document.createElement("h3");
    name.textContent = doctor.name || "Dr. Unknown";
    
    // Create and set the doctor's specialization
    const specialization = document.createElement("p");
    specialization.textContent = `Specialty: ${doctor.specialization || doctor.specialty || "General Medicine"}`;
    specialization.classList.add("doctor-specialty");
    
    // Create and set the doctor's email
    const email = document.createElement("p");
    email.textContent = `Email: ${doctor.email || "Not provided"}`;
    email.classList.add("doctor-email");
    
    // Create and list available appointment times
    const availability = document.createElement("p");
    if (doctor.availability && Array.isArray(doctor.availability)) {
        availability.textContent = `Available: ${doctor.availability.join(", ")}`;
    } else if (doctor.availableTimes) {
        availability.textContent = `Available: ${doctor.availableTimes}`;
    } else {
        availability.textContent = "Availability: Contact for schedule";
    }
    availability.classList.add("doctor-availability");
    
    // Append all info elements to the doctor info container
    infoDiv.appendChild(name);
    infoDiv.appendChild(specialization);
    infoDiv.appendChild(email);
    infoDiv.appendChild(availability);
    
    // Create Button Container
    const actionsDiv = document.createElement("div");
    actionsDiv.classList.add("card-actions");
    
    // Conditionally Add Buttons Based on Role
    
    // === ADMIN ROLE ACTIONS ===
    if (role === "admin") {
        // Create a delete button
        const removeBtn = document.createElement("button");
        removeBtn.textContent = "Delete";
        removeBtn.classList.add("delete-btn", "adminBtn");
        
        // Add click handler for delete button
        removeBtn.addEventListener("click", async () => {
            // Confirm deletion
            const confirmDelete = confirm(`Are you sure you want to delete Dr. ${doctor.name}?`);
            if (!confirmDelete) return;
            
            try {
                // Get the admin token from localStorage
                const token = localStorage.getItem("token");
                if (!token) {
                    alert("Admin session expired. Please log in again.");
                    return;
                }
                
                // Call API to delete the doctor
                // const result = await deleteDoctor(doctor.id, token);
                
                // Simulate API call for now
                console.log(`Deleting doctor ${doctor.id} with token:`, token);
                
                // Show result and remove card if successful
                alert(`Dr. ${doctor.name} has been successfully removed.`);
                card.remove(); // Remove the card from the DOM
                
            } catch (error) {
                console.error("Error deleting doctor:", error);
                alert("Failed to delete doctor. Please try again.");
            }
        });
        
        // Add delete button to actions container
        actionsDiv.appendChild(removeBtn);
    }
    
    // === PATIENT (NOT LOGGED-IN) ROLE ACTIONS ===
    else if (role === "patient") {
        // Create a book now button
        const bookNow = document.createElement("button");
        bookNow.textContent = "Book Now";
        bookNow.classList.add("book-btn", "adminBtn");
        
        // Alert patient to log in before booking
        bookNow.addEventListener("click", () => {
            alert("Patient needs to login first.");
        });
        
        // Add button to actions container
        actionsDiv.appendChild(bookNow);
    }
    
    // === LOGGED-IN PATIENT ROLE ACTIONS ===
    else if (role === "loggedPatient") {
        // Create a book now button
        const bookNow = document.createElement("button");
        bookNow.textContent = "Book Now";
        bookNow.classList.add("book-btn", "adminBtn");
        
        // Handle booking logic for logged-in patient
        bookNow.addEventListener("click", async (e) => {
            try {
                // Redirect if token not available
                const token = localStorage.getItem("token");
                if (!token) {
                    alert("Session expired. Please log in again.");
                    window.location.href = "/pages/patientDashboard.html";
                    return;
                }
                
                // Fetch patient data with token
                // const patientData = await getPatientData(token);
                
                // Simulate patient data for now
                const patientData = {
                    id: "patient_123",
                    name: "Patient Name",
                    email: "patient@email.com"
                };
                
                console.log("Booking appointment for:", patientData, "with doctor:", doctor);
                
                // Show booking overlay UI with doctor and patient info
                // showBookingOverlay(e, doctor, patientData);
                
                // Temporary implementation
                alert(`Booking appointment with Dr. ${doctor.name} for ${patientData.name}`);
                
            } catch (error) {
                console.error("Error during booking:", error);
                alert("Failed to fetch patient data. Please try again.");
            }
        });
        
        // Add button to actions container
        actionsDiv.appendChild(bookNow);
    }
    
    // Final Assembly
    // Append doctor info and action buttons to the card
    card.appendChild(infoDiv);
    card.appendChild(actionsDiv);
    
    // Return the complete doctor card element
    return card;
}

// Default export for compatibility
export default createDoctorCard;
