package com.project.back_end.services;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.project.back_end.DTO.Login;
import com.project.back_end.models.Appointment;
import com.project.back_end.models.Doctor;
import com.project.back_end.repo.AppointmentRepository;
import com.project.back_end.repo.DoctorRepository;

@Service
public class DoctorService {

    private final DoctorRepository doctorRepository;
    private final AppointmentRepository appointmentRepository;
    // TokenService will be used for token generation in validateDoctor method

    private final TokenService tokenService;

    @Autowired
    public DoctorService(DoctorRepository doctorRepository,
            AppointmentRepository appointmentRepository,
            TokenService tokenService) {
        this.doctorRepository = doctorRepository;
        this.appointmentRepository = appointmentRepository;
        this.tokenService = tokenService;
    }

    /**
     * Fetches the available slots for a specific doctor on a given date.
     *
     * @param doctorId the ID of the doctor
     * @param date     the date for which availability is needed
     * @return list of available time slots
     */
    @Transactional(readOnly = true)
    public List<String> getDoctorAvailability(Long doctorId, LocalDate date) {
        List<String> availableSlots = new ArrayList<>();

        try {
            if (doctorId == null) {
                return availableSlots;
            }

            // Get doctor's available times
            Optional<Doctor> doctorOpt = doctorRepository.findById(doctorId);
            if (doctorOpt.isEmpty()) {
                return availableSlots;
            }

            Doctor doctor = doctorOpt.get();
            List<String> allSlots = doctor.getAvailableTimes();
            if (allSlots == null || allSlots.isEmpty()) {
                return availableSlots;
            }

            // Get booked appointments for the date
            LocalDateTime startOfDay = date.atStartOfDay();
            LocalDateTime endOfDay = date.atTime(LocalTime.MAX);

            List<Appointment> bookedAppointments = appointmentRepository
                    .findByDoctorIdAndAppointmentTimeBetween(doctorId, startOfDay, endOfDay);

            // Extract booked time slots
            List<String> bookedSlots = bookedAppointments.stream()
                    .map(appointment -> {
                        LocalDateTime time = appointment.getAppointmentTime();
                        int hour = time.getHour();
                        return String.format("%02d:00-%02d:00", hour, hour + 1);
                    })
                    .toList();

            // Filter available slots
            for (String slot : allSlots) {
                if (!bookedSlots.contains(slot)) {
                    availableSlots.add(slot);
                }
            }

        } catch (Exception e) {
            // Return empty list on error
            return new ArrayList<>();
        }

        return availableSlots;
    }

    /**
     * Saves a new doctor to the database.
     *
     * @param doctor the doctor to save
     * @return 1 for success, -1 if exists, 0 for error
     */
    @Transactional
    public int saveDoctor(Doctor doctor) {
        try {
            // Check if doctor already exists by email
            Doctor existingDoctor = doctorRepository.findByEmail(doctor.getEmail());
            if (existingDoctor != null) {
                return -1; // Doctor already exists
            }

            doctorRepository.save(doctor);
            return 1; // Success

        } catch (Exception e) {
            return 0; // Internal error
        }
    }

    /**
     * Updates the details of an existing doctor.
     *
     * @param doctor the doctor with updated details
     * @return 1 for success, -1 if not found, 0 for error
     */
    @Transactional
    public int updateDoctor(Doctor doctor) {
        try {
            if (doctor == null || doctor.getId() == null) {
                return -1; // Doctor not found
            }

            Long doctorId = Objects.requireNonNull(doctor.getId());
            Optional<Doctor> existingDoctor = doctorRepository.findById(doctorId);
            if (existingDoctor.isEmpty()) {
                return -1; // Doctor not found
            }

            doctorRepository.save(doctor);
            return 1; // Success

        } catch (Exception e) {
            return 0; // Internal error
        }
    }

    /**
     * Retrieves a list of all doctors.
     *
     * @return list of all doctors
     */
    @Transactional(readOnly = true)
    public List<Doctor> getDoctors() {
        try {
            List<Doctor> doctors = doctorRepository.findAll();
            // Initialize lazy collections to prevent serialization issues
            doctors.forEach(doctor -> {
                if (doctor.getAvailableTimes() != null) {
                    doctor.getAvailableTimes().size(); // This initializes the lazy collection
                }
            });
            System.out.println("Fetched Doctors: " + doctors);
            return doctors;
        } catch (Exception e) {
            return new ArrayList<>();
        }
    }

    /**
     * Deletes a doctor by ID.
     *
     * @param id the ID of the doctor to delete
     * @return 1 for success, -1 if not found, 0 for error
     */
    @Transactional
    public int deleteDoctor(long id) {
        try {
            Optional<Doctor> doctor = doctorRepository.findById(id);
            if (doctor.isEmpty()) {
                return -1; // Doctor not found
            }

            // Delete all appointments for this doctor first
            appointmentRepository.deleteAllByDoctorId(id);

            // Delete the doctor
            doctorRepository.deleteById(id);
            return 1; // Success

        } catch (Exception e) {
            return 0; // Internal error
        }
    }

    /**
     * Validates a doctor's login credentials.
     *
     * @param login the login credentials
     * @return ResponseEntity with token or error message
     */
    public ResponseEntity<Map<String, String>> validateDoctor(Login login) {
        Map<String, String> response = new HashMap<>();

        try {
            Doctor doctor = doctorRepository.findByEmail(login.getIdentifier());
            if (doctor == null) {
                response.put("message", "Doctor not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }

            if (!doctor.getPassword().equals(login.getPassword())) {
                response.put("message", "Invalid password");
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
            }

            // Generate token
            String token = tokenService.generateToken(doctor.getEmail());
            response.put("token", token);
            response.put("message", "Login successful");
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            response.put("message", "Login error: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    /**
     * Finds doctors by their name.
     *
     * @param name the name to search for
     * @return map with list of matching doctors
     */
    @Transactional(readOnly = true)
    public Map<String, Object> findDoctorByName(String name) {
        Map<String, Object> response = new HashMap<>();

        try {
            List<Doctor> doctors = doctorRepository.findByNameLike(name);
            // Initialize lazy collections
            doctors.forEach(doctor -> {
                if (doctor.getAvailableTimes() != null) {
                    doctor.getAvailableTimes().size();
                }
            });
            response.put("doctors", doctors);
            return response;

        } catch (Exception e) {
            response.put("error", "Error finding doctors: " + e.getMessage());
            return response;
        }
    }

    /**
     * Filters doctors by name, specialty, and availability during AM/PM.
     *
     * @param name      doctor's name
     * @param specialty doctor's specialty
     * @param amOrPm    time of day (AM/PM)
     * @return map with filtered list of doctors
     */
    @Transactional(readOnly = true)
    public Map<String, Object> filterDoctorsByNameSpecilityandTime(String name, String specialty, String timeFilter) {
        Map<String, Object> response = new HashMap<>();

        try {
            List<Doctor> doctors = doctorRepository.findByNameContainingIgnoreCaseAndSpecialtyIgnoreCase(name,
                    specialty);
            List<Doctor> filteredDoctors = filterDoctorByTime(doctors, timeFilter);

            // Initialize lazy collections
            filteredDoctors.forEach(doctor -> {
                if (doctor.getAvailableTimes() != null) {
                    doctor.getAvailableTimes().size();
                }
            });

            response.put("doctors", filteredDoctors);
            return response;

        } catch (Exception e) {
            response.put("error", "Error filtering doctors: " + e.getMessage());
            return response;
        }
    }

    /**
     * Filters doctors by name and their availability during AM/PM.
     *
     * @param name   doctor's name
     * @param amOrPm time of day (AM/PM)
     * @return map with filtered list of doctors
     */
    @Transactional(readOnly = true)
    public Map<String, Object> filterDoctorByNameAndTime(String name, String timeFilter) {
        Map<String, Object> response = new HashMap<>();

        try {
            List<Doctor> doctors = doctorRepository.findByNameLike(name);
            List<Doctor> filteredDoctors = filterDoctorByTime(doctors, timeFilter);

            // Initialize lazy collections
            filteredDoctors.forEach(doctor -> {
                if (doctor.getAvailableTimes() != null) {
                    doctor.getAvailableTimes().size();
                }
            });

            response.put("doctors", filteredDoctors);
            return response;

        } catch (Exception e) {
            response.put("error", "Error filtering doctors: " + e.getMessage());
            return response;
        }
    }

    /**
     * Filters doctors by name and specialty.
     *
     * @param name     doctor's name
     * @param specilty doctor's specialty
     * @return map with filtered list of doctors
     */
    @Transactional(readOnly = true)
    public Map<String, Object> filterDoctorByNameAndSpecility(String name, String specilty) {
        Map<String, Object> response = new HashMap<>();

        try {
            List<Doctor> doctors = doctorRepository.findByNameContainingIgnoreCaseAndSpecialtyIgnoreCase(name,
                    specilty);
            // Initialize lazy collections
            doctors.forEach(doctor -> {
                if (doctor.getAvailableTimes() != null) {
                    doctor.getAvailableTimes().size();
                }
            });
            response.put("doctors", doctors);
            return response;

        } catch (Exception e) {
            response.put("error", "Error filtering doctors: " + e.getMessage());
            return response;
        }
    }

    /**
     * Filters doctors by specialty and their availability during AM/PM.
     *
     * @param specilty doctor's specialty
     * @param amOrPm   time of day (AM/PM)
     * @return map with filtered list of doctors
     */
    @Transactional(readOnly = true)
    public Map<String, Object> filterDoctorByTimeAndSpecility(String specilty, String timeFilter) {
        Map<String, Object> response = new HashMap<>();

        try {
            List<Doctor> doctors = doctorRepository.findBySpecialtyIgnoreCase(specilty);
            List<Doctor> filteredDoctors = filterDoctorByTime(doctors, timeFilter);

            // Initialize lazy collections
            filteredDoctors.forEach(doctor -> {
                if (doctor.getAvailableTimes() != null) {
                    doctor.getAvailableTimes().size();
                }
            });

            response.put("doctors", filteredDoctors);
            return response;

        } catch (Exception e) {
            response.put("error", "Error filtering doctors: " + e.getMessage());
            return response;
        }
    }

    /**
     * Filters doctors by specialty.
     *
     * @param specilty doctor's specialty
     * @return map with filtered list of doctors
     */
    @Transactional(readOnly = true)
    public Map<String, Object> filterDoctorBySpecility(String specilty) {
        Map<String, Object> response = new HashMap<>();

        try {
            List<Doctor> doctors = doctorRepository.findBySpecialtyIgnoreCase(specilty);
            // Initialize lazy collections
            doctors.forEach(doctor -> {
                if (doctor.getAvailableTimes() != null) {
                    doctor.getAvailableTimes().size();
                }
            });
            response.put("doctors", doctors);
            return response;

        } catch (Exception e) {
            response.put("error", "Error filtering doctors: " + e.getMessage());
            return response;
        }
    }

    /**
     * Filters doctors by their availability during AM/PM.
     *
     * @param amOrPm time of day (AM/PM)
     * @return map with filtered list of doctors
     */
    @Transactional(readOnly = true)
    public Map<String, Object> filterDoctorsByTime(String timeFilter) {
        Map<String, Object> response = new HashMap<>();

        try {
            List<Doctor> allDoctors = doctorRepository.findAll();
            List<Doctor> filteredDoctors = filterDoctorByTime(allDoctors, timeFilter);

            // Initialize lazy collections
            filteredDoctors.forEach(doctor -> {
                if (doctor.getAvailableTimes() != null) {
                    doctor.getAvailableTimes().size();
                }
            });

            response.put("doctors", filteredDoctors);
            return response;

        } catch (Exception e) {
            response.put("error", "Error filtering doctors: " + e.getMessage());
            return response;
        }
    }

    /**
     * Private helper method to filter doctors by their available times (AM/PM).
     *
     * @param doctors the list of doctors to filter
     * @param amOrPm  time of day (AM/PM)
     * @return filtered list of doctors
     */
    /**
     * Filters a list of doctors by time filter which can be:
     * - Specific slot: HH:MM-HH:MM (e.g. 09:00-10:00)
     * - Group: AM / PM (case-insensitive)
     * Returns doctors that have at least one matching slot or the exact slot.
     */
    private List<Doctor> filterDoctorByTime(List<Doctor> doctors, String timeFilter) {
        List<Doctor> filteredDoctors = new ArrayList<>();
        if (timeFilter == null || timeFilter.isBlank()) {
            return doctors; // no time filtering
        }

        boolean isExactSlot = timeFilter.matches("\\d{2}:\\d{2}-\\d{2}:\\d{2}");
        boolean isAM = "AM".equalsIgnoreCase(timeFilter.trim());
        boolean isPM = "PM".equalsIgnoreCase(timeFilter.trim());

        for (Doctor doctor : doctors) {
            List<String> availableTimes = doctor.getAvailableTimes();
            if (availableTimes == null || availableTimes.isEmpty()) {
                continue;
            }

            boolean matches;
            if (isExactSlot) {
                // Direct slot match
                matches = availableTimes.contains(timeFilter);
            } else if (isAM) {
                matches = availableTimes.stream()
                        .anyMatch(slot -> slot.startsWith("09:") || slot.startsWith("10:") || slot.startsWith("11:"));
            } else if (isPM) {
                matches = availableTimes.stream()
                        .anyMatch(slot -> slot.startsWith("14:") || slot.startsWith("15:") || slot.startsWith("16:"));
            } else {
                // Unknown format: treat as exact slot attempt fallback
                matches = availableTimes.contains(timeFilter);
            }

            if (matches) {
                filteredDoctors.add(doctor);
            }
        }
        return filteredDoctors;
    }
}
