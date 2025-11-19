package com.project.back_end.services;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.project.back_end.models.Prescription;
import com.project.back_end.repo.PrescriptionRepository;

@Service
public class PrescriptionService {

    private final PrescriptionRepository prescriptionRepository;

    @Autowired
    public PrescriptionService(PrescriptionRepository prescriptionRepository) {
        this.prescriptionRepository = prescriptionRepository;
    }

    /**
     * Saves a prescription to the database.
     *
     * @param prescription the prescription to save
     * @return ResponseEntity with success or error message
     */
    @Transactional
    public ResponseEntity<Map<String, String>> savePrescription(Prescription prescription) {
        Map<String, String> response = new HashMap<>();

        try {
            if (prescription == null) {
                response.put("message", "Prescription cannot be null");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
            }

            // Check if prescription already exists for this appointment
            List<Prescription> existingPrescriptions = prescriptionRepository
                    .findByAppointmentId(prescription.getAppointmentId());

            if (!existingPrescriptions.isEmpty()) {
                response.put("message", "Prescription already exists for this appointment");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
            }

            prescriptionRepository.save(prescription);
            response.put("message", "Prescription saved");
            return ResponseEntity.status(HttpStatus.CREATED).body(response);

        } catch (Exception e) {
            response.put("message", "Error saving prescription: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    /**
     * Retrieves the prescription associated with a specific appointment ID.
     *
     * @param appointmentId the appointment ID
     * @return ResponseEntity with prescription details or error message
     */
    @Transactional(readOnly = true)
    public ResponseEntity<Map<String, Object>> getPrescription(Long appointmentId) {
        Map<String, Object> response = new HashMap<>();

        try {
            if (appointmentId == null) {
                response.put("message", "Appointment ID cannot be null");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
            }

            List<Prescription> prescriptions = prescriptionRepository.findByAppointmentId(appointmentId);

            if (prescriptions.isEmpty()) {
                response.put("message", "No prescription found for this appointment");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }

            // Return the first prescription (assuming one per appointment)
            Prescription prescription = prescriptions.get(0);
            Map<String, Object> prescriptionData = new HashMap<>();
            prescriptionData.put("id", prescription.getId());
            prescriptionData.put("patientId", prescription.getPatientId());
            prescriptionData.put("doctorId", prescription.getDoctorId());
            prescriptionData.put("patientName", prescription.getPatientName());
            prescriptionData.put("doctorName", prescription.getDoctorName());
            prescriptionData.put("appointmentId", prescription.getAppointmentId());
            prescriptionData.put("medicationDetails", prescription.getMedicationDetails());
            prescriptionData.put("dosage", prescription.getDosage());
            prescriptionData.put("instructions", prescription.getInstructions());
            prescriptionData.put("dateIssued", prescription.getDateIssued());
            prescriptionData.put("logs", prescription.getLogs());

            response.put("prescription", prescriptionData);
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            response.put("message", "Error retrieving prescription: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
}
