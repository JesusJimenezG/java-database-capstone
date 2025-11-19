package com.project.back_end.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.project.back_end.models.Patient;

@Repository
public interface PatientRepository extends JpaRepository<Patient, Long> {

    /**
     * Find a patient by their email address.
     *
     * @param email the email to search for
     * @return the matching Patient or null if not found
     */
    Patient findByEmail(String email);

    /**
     * Find a patient using either email or phone number.
     *
     * @param email the email to search for
     * @param phone the phone number to search for
     * @return the matching Patient or null if not found
     */
    Patient findByEmailOrPhone(String email, String phone);

    /**
     * Find a patient by their phone number.
     *
     * @param phone the phone to search for
     * @return the matching Patient or null if not found
     */
    Patient findByPhone(String phone);
}
