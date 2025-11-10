## MySQL database design:

```plaintext
+---------------------+
|      Patients       |
|---------------------|
| - patient_id (PK)   |
| - name               |
| - email              |
| - password           |
| - phone              |
| - address            |
| - date_of_birth      |
+---------------------+
            |
            |
            v
+---------------------+
|      Doctors        |
|---------------------|
| - doctor_id (PK)    |
| - name               |
| - email              |
| - password           |
| - phone              |
| - specialty         |
| - years_of_experience|
+---------------------+
            |
            |
            v
+---------------------+
|    Appointments     |
|---------------------|
| - appointment_id(PK)|
| - patient_id (FK)   |
| - doctor_id (FK)    |
| - appointment_date  |
| - appointment_time  |
| - status            |
+---------------------+
            |
            v
+---------------------+
|      Admins        |
|---------------------|
| - admin_id (PK)     |
| - name               |
| - email              |
| - password           |
+---------------------+
```

## MongoDB database design:

```plaintext
+-------------------------+
|      Prescriptions      |
|-------------------------|
| - _id (ObjectId)        |
| - patient_id (String)   |
| - doctor_id (String)    |
| - medication_details    |
| - dosage                |
| - instructions          |
| - date_issued           |
| - logs (Array)          |
+-------------------------+
```

## Relationships:

1. Each patient can have multiple appointments with different doctors (One-to-Many relationship between Patients and Appointments).
2. Each doctor can have multiple appointments with different patients (One-to-Many relationship between Doctors and Appointments).
3. Each prescription is linked to a specific patient and doctor via their IDs (Many-to-One relationship from Prescriptions to Patients and Doctors).

## JSON example:

### Prescription Document

```json
{
  "prescription_id": "609c1f2e8f1b2c0015b8e4d1",
  "patient_id": "12345",
  "doctor_id": "67890",
  "medication_details": "Amoxicillin 500mg",
  "dosage": "Take one tablet three times a day",
  "instructions": "Take after meals",
  "date_issued": "2024-06-15"
}
```

### Appointment Record

```json
{
  "appointment_id": 1,
  "patient_id": 12345,
  "doctor_id": 67890,
  "appointment_date": "2024-06-20",
  "appointment_time": "10:00 AM",
  "status": "Scheduled"
}
```

### Admin Record

```json
{
  "admin_id": 1,
  "name": "Admin User",
  "email": "admin@example.com",
  "password": "hashed_password"
}
```

### Doctor Record

```json
{
  "doctor_id": 67890,
  "name": "Dr. John Doe",
  "email": "dr.johndoe@example.com",
  "password": "hashed_password",
  "phone": "555-1234",
  "specialty": "Cardiology",
  "years_of_experience": 10
}
```

### Patient Record

```json
{
  "patient_id": 12345,
  "name": "Jane Smith",
  "email": "janesmith@example.com",
  "password": "hashed_password",
  "phone": "555-5678",
  "address": "123 Main St, Anytown, USA",
  "date_of_birth": "1990-01-01"
}
```
