package com.project.back_end.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.project.back_end.models.Doctor;

@Repository
public interface DoctorRepository extends JpaRepository<Doctor, Long> {

   /**
    * Find a doctor by their email address.
    *
    * @param email the email to search for
    * @return the matching Doctor or null if not found
    */
   Doctor findByEmail(String email);

   /**
    * Find doctors by partial name match.
    *
    * @param name the name pattern to search for
    * @return list of doctors matching the pattern
    */
   @Query("SELECT d FROM Doctor d WHERE d.name LIKE CONCAT('%', :name, '%')")
   List<Doctor> findByNameLike(@Param("name") String name);

   /**
    * Filter doctors by partial name and exact specialty (case-insensitive).
    *
    * @param name      the name pattern to search for
    * @param specialty the specialty to match exactly (case-insensitive)
    * @return list of doctors matching the criteria
    */
   @Query("SELECT d FROM Doctor d WHERE LOWER(d.name) LIKE LOWER(CONCAT('%', :name, '%')) AND LOWER(d.specialty) = LOWER(:specialty)")
   List<Doctor> findByNameContainingIgnoreCaseAndSpecialtyIgnoreCase(@Param("name") String name,
         @Param("specialty") String specialty);

   /**
    * Find doctors by specialty, ignoring case.
    *
    * @param specialty the specialty to search for
    * @return list of doctors with the specified specialty
    */
   List<Doctor> findBySpecialtyIgnoreCase(String specialty);
}