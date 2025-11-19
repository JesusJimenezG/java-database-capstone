package com.project.back_end.controllers;

import com.project.back_end.models.Appointment;
import com.project.back_end.services.AppointmentService;
import com.project.back_end.services.Service;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Map;

@RestController
@RequestMapping("/appointments")
public class AppointmentController {

    @Autowired
    private AppointmentService appointmentService;

    @Autowired
    private Service service;

    @GetMapping("/{date}/{patientName}/{token}")
    public ResponseEntity<?> getAppointments(@PathVariable String date, @PathVariable String patientName,
            @PathVariable String token) {
        try {
            // Validate token for doctor role
            ResponseEntity<Map<String, String>> tokenValidation = service.validateToken(token, "doctor");
            if (tokenValidation != null) {
                return tokenValidation;
            }

            LocalDate appointmentDate = LocalDate.parse(date);
            Map<String, Object> result = appointmentService.getAppointment(patientName, appointmentDate, token);

            if (result.containsKey("error")) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(result);
            }

            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "An error occurred while fetching appointments"));
        }
    }

    @PostMapping("/{token}")
    public ResponseEntity<?> bookAppointment(@RequestBody Appointment appointment, @PathVariable String token) {
        try {
            // Validate token for patient role
            ResponseEntity<Map<String, String>> tokenValidation = service.validateToken(token, "patient");
            if (tokenValidation != null) {
                return tokenValidation;
            }

            // Validate appointment data
            int validationResult = service.validateAppointment(appointment);
            if (validationResult != 1) {
                String message = validationResult == -1 ? "Invalid doctor ID" : "Appointment time unavailable";
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", message));
            }

            int result = appointmentService.bookAppointment(appointment);

            if (result == 1) {
                return ResponseEntity.ok(Map.of("message", "Appointment booked successfully"));
            } else {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(Map.of("message", "Failed to book appointment"));
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "An error occurred while booking appointment"));
        }
    }

    @PutMapping("/{token}")
    public ResponseEntity<?> updateAppointment(@RequestBody Appointment appointment, @PathVariable String token) {
        try {
            // Validate token for patient role
            ResponseEntity<Map<String, String>> tokenValidation = service.validateToken(token, "patient");
            if (tokenValidation != null) {
                return tokenValidation;
            }

            ResponseEntity<Map<String, String>> result = appointmentService.updateAppointment(appointment);
            return result;
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "An error occurred while updating appointment"));
        }
    }

    @DeleteMapping("/{id}/{token}")
    public ResponseEntity<?> cancelAppointment(@PathVariable long id, @PathVariable String token) {
        try {
            // Validate token for patient role
            ResponseEntity<Map<String, String>> tokenValidation = service.validateToken(token, "patient");
            if (tokenValidation != null) {
                return tokenValidation;
            }

            ResponseEntity<Map<String, String>> result = appointmentService.cancelAppointment(id, token);
            return result;
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "An error occurred while canceling appointment"));
        }
    }

    @GetMapping("/doctor/{token}")
    public ResponseEntity<?> getAppointmentsByDoctor(@PathVariable String token) {
        try {
            // Validate token for doctor role
            ResponseEntity<Map<String, String>> tokenValidation = service.validateToken(token, "doctor");
            if (tokenValidation != null) {
                return tokenValidation;
            }

            Map<String, Object> result = appointmentService.getAllAppointmentsForDoctor(token);
            if (result.containsKey("error")) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(result);
            }
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "An error occurred while fetching appointments"));
        }
    }
}
