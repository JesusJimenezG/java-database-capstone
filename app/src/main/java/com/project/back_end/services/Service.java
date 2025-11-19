package com.project.back_end.services;

import java.util.HashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import com.project.back_end.DTO.Login;
import com.project.back_end.models.Admin;
import com.project.back_end.models.Appointment;
import com.project.back_end.models.Patient;
import com.project.back_end.repo.AdminRepository;
import com.project.back_end.repo.DoctorRepository;
import com.project.back_end.repo.PatientRepository;

@org.springframework.stereotype.Service
public class Service {

    private final TokenService tokenService;
    private final AdminRepository adminRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final DoctorService doctorService;
    private final PatientService patientService;

    @Autowired
    public Service(TokenService tokenService,
            AdminRepository adminRepository,
            DoctorRepository doctorRepository,
            PatientRepository patientRepository,
            DoctorService doctorService,
            PatientService patientService) {
        this.tokenService = tokenService;
        this.adminRepository = adminRepository;
        this.doctorRepository = doctorRepository;
        this.patientRepository = patientRepository;
        this.doctorService = doctorService;
        this.patientService = patientService;
    }

    /**
     * Checks the validity of a token for a given user.
     *
     * @param token the token to be validated
     * @param user  the user to whom the token belongs
     * @return ResponseEntity with error message if token is invalid
     */
    public ResponseEntity<Map<String, String>> validateToken(String token, String user) {
        Map<String, String> response = new HashMap<>();

        if (!tokenService.validateToken(token, user)) {
            response.put("message", "Invalid or expired token");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
        }

        return null; // Token is valid, no response needed
    }

    /**
     * Validates the login credentials of an admin.
     *
     * @param receivedAdmin the admin credentials to be validated
     * @return ResponseEntity with generated token if authenticated
     */
    public ResponseEntity<Map<String, String>> validateAdmin(Login login) {
        Map<String, String> response = new HashMap<>();

        try {
            Admin admin = adminRepository.findByUsername(login.getIdentifier());
            if (admin == null) {
                response.put("message", "Admin not found");
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
            }

            if (!admin.getPassword().equals(login.getPassword())) {
                response.put("message", "Invalid password");
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
            }

            String token = tokenService.generateToken(admin.getUsername());
            response.put("token", token);
            response.put("message", "Login successful");
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            response.put("message", "Login error: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    /**
     * Filters doctors based on name, specialty, and available time.
     *
     * @param name      the name of the doctor
     * @param specialty the specialty of the doctor
     * @param time      the available time of the doctor
     * @return map with list of doctors that match the filtering criteria
     */
    public Map<String, Object> filterDoctor(String name, String specialty, String time) {
        // Normalize inputs: treat null, "", and literal "null" (case-insensitive) as
        // absent
        String normName = (name == null || name.trim().isEmpty() || "null".equalsIgnoreCase(name.trim())) ? null
                : name.trim();
        String normSpecialty = (specialty == null || specialty.trim().isEmpty()
                || "null".equalsIgnoreCase(specialty.trim())) ? null : specialty.trim();
        String normTime = (time == null || time.trim().isEmpty() || "null".equalsIgnoreCase(time.trim())) ? null
                : time.trim();

        // All filters absent -> return all doctors
        if (normName == null && normSpecialty == null && normTime == null) {
            Map<String, Object> response = new HashMap<>();
            response.put("doctors", doctorService.getDoctors());
            return response;
        }

        // name + specialty + time
        if (normName != null && normSpecialty != null && normTime != null) {
            return doctorService.filterDoctorsByNameSpecilityandTime(normName, normSpecialty, normTime);
        }
        // name + time
        if (normName != null && normTime != null) {
            return doctorService.filterDoctorByNameAndTime(normName, normTime);
        }
        // specialty + time
        if (normSpecialty != null && normTime != null) {
            return doctorService.filterDoctorByTimeAndSpecility(normSpecialty, normTime);
        }
        // name + specialty
        if (normName != null && normSpecialty != null) {
            return doctorService.filterDoctorByNameAndSpecility(normName, normSpecialty);
        }
        // name only
        if (normName != null) {
            return doctorService.findDoctorByName(normName);
        }
        // specialty only
        if (normSpecialty != null) {
            return doctorService.filterDoctorBySpecility(normSpecialty);
        }
        // time only
        if (normTime != null) {
            return doctorService.filterDoctorsByTime(normTime);
        }

        // Fallback (should not reach here)
        Map<String, Object> response = new HashMap<>();
        response.put("doctors", doctorService.getDoctors());
        return response;
    }

    /**
     * Validates whether an appointment is available based on the doctor's schedule.
     *
     * @param appointment the appointment to validate
     * @return 1 if valid, 0 if unavailable, -1 if doctor doesn't exist
     */
    public int validateAppointment(Appointment appointment) {
        try {
            if (appointment == null || appointment.getDoctor() == null || appointment.getDoctor().getId() == null) {
                return -1; // Invalid appointment data
            }

            Long doctorId = appointment.getDoctor().getId();
            if (doctorId == null) {
                return -1; // Invalid doctor ID
            }

            // Check if doctor exists
            if (!doctorRepository.existsById(doctorId)) {
                return -1; // Doctor doesn't exist
            }

            // Get available slots for the doctor on the appointment date
            java.time.LocalDate appointmentDate = appointment.getAppointmentTime().toLocalDate();
            java.util.List<String> availableSlots = doctorService.getDoctorAvailability(doctorId, appointmentDate);

            // Check if the appointment time matches any available slot
            java.time.LocalTime appointmentTime = appointment.getAppointmentTime().toLocalTime();
            String requestedSlot = String.format("%02d:00-%02d:00", appointmentTime.getHour(),
                    appointmentTime.getHour() + 1);

            if (availableSlots.contains(requestedSlot)) {
                return 1; // Valid appointment time
            } else {
                return 0; // Time unavailable
            }

        } catch (Exception e) {
            return 0; // Error occurred, treat as unavailable
        }
    }

    /**
     * Checks whether a patient exists based on their email or phone number.
     *
     * @param patient the patient to validate
     * @return true if the patient does not exist, false if the patient exists
     */
    public boolean validatePatient(Patient patient) {
        try {
            if (patient == null) {
                return false;
            }

            String email = patient.getEmail() != null ? patient.getEmail().trim() : "";
            String phone = patient.getPhone() != null ? patient.getPhone().trim() : "";

            Patient existingPatient = null;
            if (!email.isEmpty()) {
                existingPatient = patientRepository.findByEmail(email);
            }
            if (existingPatient == null && !phone.isEmpty()) {
                existingPatient = patientRepository.findByPhone(phone);
            }

            if (existingPatient == null && (!email.isEmpty() || !phone.isEmpty())) {
                existingPatient = patientRepository.findByEmailOrPhone(email, phone);
            }

            return existingPatient == null;
        } catch (Exception e) {
            System.out.println("Error in validatePatient: " + e.getMessage());
            return false;
        }
    }

    /**
     * Validates a patient's login credentials.
     *
     * @param login the login credentials of the patient
     * @return ResponseEntity with generated token if login is valid
     */
    public ResponseEntity<Map<String, String>> validatePatientLogin(Login login) {
        Map<String, String> response = new HashMap<>();

        try {
            Patient patient = patientRepository.findByEmail(login.getIdentifier());
            if (patient == null) {
                response.put("message", "Patient not found");
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
            }

            if (!patient.getPassword().equals(login.getPassword())) {
                response.put("message", "Invalid password");
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
            }

            String token = tokenService.generateToken(patient.getEmail());
            response.put("token", token);
            response.put("message", "Login successful");
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            response.put("message", "Login error: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    /**
     * Filters patient appointments based on condition and doctor name.
     *
     * @param condition the medical condition to filter by
     * @param name      the doctor's name to filter by
     * @param token     the authentication token to identify the patient
     * @return ResponseEntity with filtered list of patient appointments
     */
    public ResponseEntity<Map<String, Object>> filterPatient(String condition, String name, String token) {
        try {
            // Extract patient ID from token (placeholder - would need to decode token to
            // get patient ID)
            String email = tokenService.extractIdentifier(token);
            if (email == null) {
                Map<String, Object> errorResponse = new HashMap<>();
                errorResponse.put("message", "Invalid token");
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(errorResponse);
            }

            Patient patient = patientRepository.findByEmail(email);
            if (patient == null) {
                Map<String, Object> errorResponse = new HashMap<>();
                errorResponse.put("message", "Patient not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(errorResponse);
            }

            Long patientId = patient.getId();

            // Apply filters based on provided parameters
            if (condition != null && !condition.isEmpty() && name != null && !name.isEmpty()) {
                return patientService.filterByDoctorAndCondition(condition, name, patientId);
            } else if (condition != null && !condition.isEmpty()) {
                return patientService.filterByCondition(condition, patientId);
            } else if (name != null && !name.isEmpty()) {
                return patientService.filterByDoctor(name, patientId);
            } else {
                // No filters provided, get all appointments
                return patientService.getPatientAppointment(patientId, token);
            }

        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("message", "Error filtering appointments: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    /**
     * Fetch a patient entity directly from a token (email encoded in token).
     * Returns null if token invalid or patient not found.
     */
    public Patient getPatientByToken(String token) {
        try {
            String email = tokenService.extractIdentifier(token);
            if (email == null) {
                return null;
            }
            return patientRepository.findByEmail(email);
        } catch (Exception e) {
            return null;
        }
    }
}
