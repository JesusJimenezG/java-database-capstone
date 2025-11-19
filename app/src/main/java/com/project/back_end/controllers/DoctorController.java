package com.project.back_end.controllers;

import com.project.back_end.DTO.Login;
import com.project.back_end.models.Doctor;
import com.project.back_end.services.DoctorService;
import com.project.back_end.services.Service;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("${api.path}" + "doctor")
public class DoctorController {

    @Autowired
    private DoctorService doctorService;

    @Autowired
    private Service service;

    @GetMapping("/availability/{user}/{doctorId}/{date}/{token}")
    public ResponseEntity<?> getDoctorAvailability(@PathVariable String user, @PathVariable Long doctorId,
            @PathVariable String date, @PathVariable String token) {
        try {
            // Validate token
            ResponseEntity<Map<String, String>> tokenValidation = service.validateToken(token, user);
            if (tokenValidation != null) {
                return tokenValidation;
            }

            LocalDate appointmentDate = LocalDate.parse(date);
            List<String> availability = doctorService.getDoctorAvailability(doctorId, appointmentDate);

            return ResponseEntity.ok(Map.of("availability", availability));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Error fetching doctor availability"));
        }
    }

    @GetMapping
    public ResponseEntity<?> getDoctor() {
        try {
            List<Doctor> doctors = doctorService.getDoctors();
            return ResponseEntity.ok(Map.of("doctors", doctors));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Error fetching doctors"));
        }
    }

    @PostMapping("/{token}")
    public ResponseEntity<?> saveDoctor(@RequestBody Doctor doctor, @PathVariable String token) {
        try {
            // Validate token for admin
            ResponseEntity<Map<String, String>> tokenValidation = service.validateToken(token, "admin");
            if (tokenValidation != null) {
                return tokenValidation;
            }

            int result = doctorService.saveDoctor(doctor);

            if (result == 1) {
                return ResponseEntity.ok(Map.of("message", "Doctor added to db"));
            } else if (result == -1) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(Map.of("message", "Doctor already exists"));
            } else {
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body(Map.of("message", "Some internal error occurred"));
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Some internal error occurred"));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> doctorLogin(@RequestBody Login login) {
        try {
            return doctorService.validateDoctor(login);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Login error occurred"));
        }
    }

    @PutMapping("/{token}")
    public ResponseEntity<?> updateDoctor(@RequestBody Doctor doctor, @PathVariable String token) {
        try {
            // Validate token for admin
            ResponseEntity<Map<String, String>> tokenValidation = service.validateToken(token, "admin");
            if (tokenValidation != null) {
                return tokenValidation;
            }

            int result = doctorService.updateDoctor(doctor);

            if (result == 1) {
                return ResponseEntity.ok(Map.of("message", "Doctor updated"));
            } else if (result == -1) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("message", "Doctor not found"));
            } else {
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body(Map.of("message", "Some internal error occurred"));
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Some internal error occurred"));
        }
    }

    @DeleteMapping("/{id}/{token}")
    public ResponseEntity<?> deleteDoctor(@PathVariable long id, @PathVariable String token) {
        try {
            // Validate token for admin
            ResponseEntity<Map<String, String>> tokenValidation = service.validateToken(token, "admin");
            if (tokenValidation != null) {
                return tokenValidation;
            }

            int result = doctorService.deleteDoctor(id);

            if (result == 1) {
                return ResponseEntity.ok(Map.of("message", "Doctor deleted successfully"));
            } else if (result == -1) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("message", "Doctor not found with id"));
            } else {
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body(Map.of("message", "Some internal error occurred"));
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Some internal error occurred"));
        }
    }

    @GetMapping("/filter/{name}/{time}/{speciality}")
    public ResponseEntity<?> filter(@PathVariable String name, @PathVariable String time,
            @PathVariable String speciality) {
        try {
            Map<String, Object> result = service.filterDoctor(name, speciality, time);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Error filtering doctors"));
        }
    }
}
