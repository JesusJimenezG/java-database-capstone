// Doctor Services - API Communication Layer
import { API_BASE_URL } from "../config/config.js";

const DOCTOR_API = API_BASE_URL + '/doctor';

// Function to Get All Doctors
export async function getDoctors() {
    try {
        const response = await fetch(DOCTOR_API);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        return data.doctors || data || [];
    } catch (error) {
        console.error('Error fetching doctors:', error);
        return [];
    }
}

// Function to Delete a Doctor
export async function deleteDoctor(id, token) {
    try {
        const deleteUrl = `${DOCTOR_API}/${id}/${token}`;
        const response = await fetch(deleteUrl, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        const data = await response.json();
        if (response.ok) {
            return { success: true, message: data.message || 'Doctor deleted successfully' };
        } else {
            return { success: false, message: data.message || 'Failed to delete doctor' };
        }
    } catch (error) {
        console.error('Error deleting doctor:', error);
        return { success: false, message: 'Network error occurred while deleting doctor' };
    }
}

// Function to Save (Add) a New Doctor
export async function saveDoctor(doctor, token) {
    try {
        const saveUrl = `${DOCTOR_API}/${token}`;
        const response = await fetch(saveUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(doctor)
        });
        const data = await response.json();
        if (response.ok) {
            return { success: true, message: data.message || 'Doctor added successfully', doctor: data.doctor || data };
        } else {
            return { success: false, message: data.message || 'Failed to add doctor' };
        }
    } catch (error) {
        console.error('Error saving doctor:', error);
        return { success: false, message: 'Network error occurred while saving doctor' };
    }
}

// Function to Filter Doctors
export async function filterDoctors(name, time, specialty) {
    try {
        // Construct URL with query parameters or path variables as per backend requirement
        // The instructions say: "Constructs a GET request URL by passing these values as route parameters."
        // Assuming the path is /filter/{name}/{time}/{specialty} based on previous code
        // But we need to handle null/empty values.
        // If the previous code used /filter/name/time/specialty, let's stick to that but ensure encoding.
        // If parameters are null/empty, we might need to pass a placeholder or handle it.
        // Let's check the previous implementation which used encodeURIComponent.

        const n = name || 'null';
        const t = time || 'null';
        const s = specialty || 'null';

        const filterUrl = `${DOCTOR_API}/filter/${encodeURIComponent(n)}/${encodeURIComponent(t)}/${encodeURIComponent(s)}`;

        const response = await fetch(filterUrl);

        if (response.ok) {
            const data = await response.json();
            return { doctors: data.doctors || data || [], success: true };
        } else {
            console.error('Filter request failed:', response.status, response.statusText);
            return { doctors: [], success: false, message: 'Failed to filter doctors' };
        }
    } catch (error) {
        console.error('Error filtering doctors:', error);
        alert('Error occurred while filtering doctors. Please try again.');
        return { doctors: [], success: false, message: 'Network error occurred while filtering doctors' };
    }
}
