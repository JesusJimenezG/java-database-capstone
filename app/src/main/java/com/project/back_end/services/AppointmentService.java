package com.project.back_end.services;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.project.back_end.models.Appointment;
import com.project.back_end.models.Doctor;
import com.project.back_end.models.Patient;
import com.project.back_end.repo.AppointmentRepository;
import com.project.back_end.repo.DoctorRepository;
import com.project.back_end.repo.PatientRepository;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final TokenService tokenService;
    private final com.project.back_end.services.Service service;

    @Autowired
    public AppointmentService(AppointmentRepository appointmentRepository,
            PatientRepository patientRepository,
            DoctorRepository doctorRepository,
            TokenService tokenService,
            @Lazy com.project.back_end.services.Service service) {
        this.appointmentRepository = appointmentRepository;
        this.patientRepository = patientRepository;
        this.doctorRepository = doctorRepository;
        this.tokenService = tokenService;
        this.service = service;
    }

    /**
     * Books a new appointment.
     *
     * @param appointment the appointment to book
     * @return 1 if successful, 0 if there's an error
     */
    @Transactional
    public int bookAppointment(Appointment appointment) {
        try {
            if (appointment == null) {
                return 0;
            }
            // Ensure status is set (e.g., 0 for scheduled)
            appointment.setStatus(0);
            appointmentRepository.save(appointment);
            return 1;
        } catch (Exception e) {
            return 0;
        }
    }

    /**
     * Updates an existing appointment.
     *
     * @param appointment the appointment to update
     * @return ResponseEntity with success or failure message
     */
    @Transactional
    public ResponseEntity<Map<String, String>> updateAppointment(Appointment appointment) {
        Map<String, String> response = new HashMap<>();

        try {
            if (appointment == null || appointment.getId() == null) {
                response.put("message", "Invalid appointment data");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
            }

            Optional<Appointment> existingAppointmentOpt = appointmentRepository.findById(appointment.getId());

            if (existingAppointmentOpt.isEmpty()) {
                response.put("message", "Appointment not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }

            // Validate appointment using Service
            int validationResult = service.validateAppointment(appointment);
            if (validationResult == 0) {
                response.put("message", "Appointment time unavailable");
                return ResponseEntity.status(HttpStatus.CONFLICT).body(response);
            } else if (validationResult == -1) {
                response.put("message", "Invalid doctor");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
            }

            appointmentRepository.save(appointment);
            response.put("message", "Appointment updated successfully");
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            response.put("message", "Error updating appointment: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    /**
     * Cancels an existing appointment.
     *
     * @param id    the appointment ID to cancel
     * @param token the authorization token
     * @return ResponseEntity with success or failure message
     */
    @Transactional
    public ResponseEntity<Map<String, String>> cancelAppointment(long id, String token) {
        Map<String, String> response = new HashMap<>();

        try {
            Optional<Appointment> appointmentOpt = appointmentRepository.findById(id);

            if (appointmentOpt.isEmpty()) {
                response.put("message", "Appointment not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }

            Appointment appointment = appointmentOpt.get();

            // Validate token and check if patient owns the appointment
            String email = tokenService.extractIdentifier(token);
            if (email == null) {
                response.put("message", "Invalid token");
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
            }

            Patient patient = patientRepository.findByEmail(email);
            if (patient == null) {
                response.put("message", "Patient not found");
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
            }

            if (!appointment.getPatient().getId().equals(patient.getId())) {
                response.put("message", "Unauthorized to cancel this appointment");
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(response);
            }

            appointmentRepository.delete(appointment);
            response.put("message", "Appointment cancelled successfully");
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            response.put("message", "Error cancelling appointment: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    /**
     * Retrieves appointments for a specific doctor on a specific date.
     *
     * @param pname patient name to filter by (optional, use 'all' for no filtering)
     * @param date  the date for appointments
     * @param token the authorization token
     * @return Map containing the list of appointments
     */
    @Transactional(readOnly = true)
    public Map<String, Object> getAppointment(String pname, LocalDate date, String token) {
        Map<String, Object> response = new HashMap<>();

        try {
            String email = tokenService.extractIdentifier(token);
            if (email == null) {
                response.put("message", "Invalid token");
                return response;
            }

            Doctor doctor = doctorRepository.findByEmail(email);
            if (doctor == null) {
                response.put("message", "Doctor not found");
                return response;
            }

            LocalDateTime start = date.atStartOfDay();
            LocalDateTime end = date.atTime(LocalTime.MAX);

            List<Appointment> appointments;
            // Check if pname is provided and not 'all' (case-insensitive)
            if (pname != null && !pname.isEmpty() && !pname.equalsIgnoreCase("all")) {
                appointments = appointmentRepository
                        .findByDoctorIdAndPatient_NameContainingIgnoreCaseAndAppointmentTimeBetween(
                                doctor.getId(), pname, start, end);
            } else {
                appointments = appointmentRepository.findByDoctorIdAndAppointmentTimeBetween(doctor.getId(), start,
                        end);
            }

            response.put("appointments", appointments);
            return response;

        } catch (Exception e) {
            response.put("error", "Error retrieving appointments: " + e.getMessage());
            return response;
        }
    }

    /**
     * Retrieves all appointments for the authenticated doctor (from token).
     *
     * @param token the authorization token
     * @return Map containing the list of appointments
     */
    @Transactional(readOnly = true)
    public Map<String, Object> getAllAppointmentsForDoctor(String token) {
        Map<String, Object> response = new HashMap<>();
        try {
            String email = tokenService.extractIdentifier(token);
            if (email == null) {
                response.put("message", "Invalid token");
                return response;
            }

            Doctor doctor = doctorRepository.findByEmail(email);
            if (doctor == null) {
                response.put("message", "Doctor not found");
                return response;
            }

            List<Appointment> appointments = appointmentRepository
                    .findAllByDoctorIdOrderByAppointmentTimeAsc(doctor.getId());

            response.put("appointments", appointments);
            return response;
        } catch (Exception e) {
            response.put("error", "Error retrieving appointments: " + e.getMessage());
            return response;
        }
    }
}
