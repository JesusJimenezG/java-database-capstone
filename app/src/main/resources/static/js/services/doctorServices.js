// Doctor Services - API Communication Layer

// Import API Base URL
import { API_BASE_URL } from "../config/config.js";

// Set Doctor API Endpoint
const DOCTOR_API = API_BASE_URL + '/doctor';

// Function to Get All Doctors
export async function getDoctors() {
    try {
        // Send GET request to the doctor endpoint
        const response = await fetch(DOCTOR_API);
        
        // Check if response is successful
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        // Convert response to JSON
        const data = await response.json();
        
        // Return the doctors array from response
        return data.doctors || data || [];
        
    } catch (error) {
        // Log error and return empty array to avoid breaking frontend
        console.error('Error fetching doctors:', error);
        return [];
    }
}

// Function to Delete a Doctor
export async function deleteDoctor(id, token) {
    try {
        // Construct the full endpoint URL with ID and token
        const deleteUrl = `${DOCTOR_API}/${id}/${token}`;
        
        // Send DELETE request
        const response = await fetch(deleteUrl, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        
        // Parse JSON response
        const data = await response.json();
        
        // Return structured response
        if (response.ok) {
            return {
                success: true,
                message: data.message || 'Doctor deleted successfully'
            };
        } else {
            return {
                success: false,
                message: data.message || 'Failed to delete doctor'
            };
        }
        
    } catch (error) {
        // Log error and return default failure response
        console.error('Error deleting doctor:', error);
        return {
            success: false,
            message: 'Network error occurred while deleting doctor'
        };
    }
}

// Function to Save (Add) a New Doctor
export async function saveDoctor(doctor, token) {
    try {
        // Construct URL with token in path
        const saveUrl = `${DOCTOR_API}/${token}`;
        
        // Send POST request with doctor data
        const response = await fetch(saveUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            // Convert doctor object to JSON in request body
            body: JSON.stringify(doctor)
        });
        
        // Parse JSON response
        const data = await response.json();
        
        // Return structured response
        if (response.ok) {
            return {
                success: true,
                message: data.message || 'Doctor added successfully',
                doctor: data.doctor || data
            };
        } else {
            return {
                success: false,
                message: data.message || 'Failed to add doctor'
            };
        }
        
    } catch (error) {
        // Catch and log errors, return failure response
        console.error('Error saving doctor:', error);
        return {
            success: false,
            message: 'Network error occurred while saving doctor'
        };
    }
}

// Function to Filter Doctors
export async function filterDoctors(name = '', time = '', specialty = '') {
    try {
        // Construct GET request URL with filter parameters
        const filterUrl = `${DOCTOR_API}/filter/${encodeURIComponent(name)}/${encodeURIComponent(time)}/${encodeURIComponent(specialty)}`;
        
        // Send GET request with filter parameters
        const response = await fetch(filterUrl);
        
        // Check if response is OK
        if (response.ok) {
            // Parse and return doctor data
            const data = await response.json();
            return {
                doctors: data.doctors || data || [],
                success: true
            };
        } else {
            // Log error and return empty doctors array
            console.error('Filter request failed:', response.status, response.statusText);
            return {
                doctors: [],
                success: false,
                message: 'Failed to filter doctors'
            };
        }
        
    } catch (error) {
        // Catch any other errors, alert user, and return default empty result
        console.error('Error filtering doctors:', error);
        alert('Error occurred while filtering doctors. Please try again.');
        return {
            doctors: [],
            success: false,
            message: 'Network error occurred while filtering doctors'
        };
    }
}

// Additional utility function to get a single doctor by ID
export async function getDoctorById(id) {
    try {
        const response = await fetch(`${DOCTOR_API}/${id}`);
        
        if (response.ok) {
            const data = await response.json();
            return {
                success: true,
                doctor: data.doctor || data
            };
        } else {
            return {
                success: false,
                message: 'Doctor not found'
            };
        }
        
    } catch (error) {
        console.error('Error fetching doctor by ID:', error);
        return {
            success: false,
            message: 'Network error occurred while fetching doctor'
        };
    }
}

// Function to update an existing doctor
export async function updateDoctor(id, doctorData, token) {
    try {
        const updateUrl = `${DOCTOR_API}/${id}/${token}`;
        
        const response = await fetch(updateUrl, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(doctorData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            return {
                success: true,
                message: data.message || 'Doctor updated successfully',
                doctor: data.doctor || data
            };
        } else {
            return {
                success: false,
                message: data.message || 'Failed to update doctor'
            };
        }
        
    } catch (error) {
        console.error('Error updating doctor:', error);
        return {
            success: false,
            message: 'Network error occurred while updating doctor'
        };
    }
}
