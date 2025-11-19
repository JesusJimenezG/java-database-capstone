package com.project.back_end.controllers;

import com.project.back_end.DTO.Login;
import com.project.back_end.models.Patient;
import com.project.back_end.services.PatientService;
import com.project.back_end.services.Service;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/patient")
public class PatientController {

    @Autowired
    private PatientService patientService;

    @Autowired
    private Service service;

    @GetMapping("/{token}")
    public ResponseEntity<?> getPatient(@PathVariable String token) {
        try {
            // Validate token for patient role
            ResponseEntity<Map<String, String>> tokenValidation = service.validateToken(token, "patient");
            if (tokenValidation != null) {
                return tokenValidation;
            }

            return patientService.getPatientDetails(token);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Error retrieving patient details"));
        }
    }

    @PostMapping
    public ResponseEntity<?> createPatient(@RequestBody Patient patient) {
        try {
            // Validate if patient already exists
            if (!service.validatePatient(patient)) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(Map.of("message", "Patient with email id or phone no already exist"));
            }

            int result = patientService.createPatient(patient);

            if (result == 1) {
                return ResponseEntity.ok(Map.of("message", "Signup successful"));
            } else {
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body(Map.of("message", "Internal server error"));
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Internal server error"));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Login login) {
        try {
            return service.validatePatientLogin(login);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Login error occurred"));
        }
    }

    @GetMapping("/{id}/{token}")
    public ResponseEntity<?> getPatientAppointment(@PathVariable Long id, @PathVariable String token) {
        try {
            // Validate token for patient role
            ResponseEntity<Map<String, String>> tokenValidation = service.validateToken(token, "patient");
            if (tokenValidation != null) {
                return tokenValidation;
            }
            // Single fetch of patient using token
            Patient patient = service.getPatientByToken(token);
            if (patient == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of("message", "Invalid token or patient not found"));
            }
            if (!patient.getId().equals(id)) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of("message", "Unauthorized access"));
            }
            System.out.println("Fetching appointments for patient ID: " + id + " (single patient fetch)");
            return patientService.getPatientAppointment(patient);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Error retrieving patient appointments"));
        }
    }

    @GetMapping("/filter/{condition}/{name}/{token}")
    public ResponseEntity<?> filterPatientAppointment(@PathVariable String condition,
            @PathVariable String name,
            @PathVariable String token) {
        try {
            // Validate token for patient role
            ResponseEntity<Map<String, String>> tokenValidation = service.validateToken(token, "patient");
            if (tokenValidation != null) {
                return tokenValidation;
            }

            return service.filterPatient(condition, name, token);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Error filtering patient appointments"));
        }
    }
}
