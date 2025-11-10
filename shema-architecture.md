This Spring Boot application uses both MVC and REST controllers. Thymeleaf templates are used for the Admin and Doctor dashboards, while REST APIs serve all other modules. The application interacts with two databases—MySQL (for patient, doctor, appointment, and admin data) and MongoDB (for prescriptions). All controllers route requests through a common service layer, which in turn delegates to the appropriate repositories. MySQL uses JPA entities while MongoDB uses document models.

```plaintext
+-------------------+
|   Client Layer    |
|-------------------|
| - Web Browsers    |
| - Mobile Apps     |
+-------------------+
          |
          v
+-------------------+
|  Controller Layer |
|-------------------|
| - MVC Controllers |  <--- Thymeleaf Templates
|   (Admin, Doctor) |
| - REST Controllers|  <--- JSON APIs
|   (Patients,     |
|    Appointments, |
|    Prescriptions)|
+-------------------+
          |
          v
+-------------------+
|   Service Layer   |
|-------------------|
| - Business Logic  |
| - Transaction Mgmt|
+-------------------+
          |
          v
+-------------------+
|  Repository Layer |
|-------------------|
| - JPA Repositories|  <--- MySQL
|   (Patients,     |
|    Doctors,      |
|    Appointments, |
|    Admins)      |
| - MongoDB Repos   |  <--- MongoDB
|   (Prescriptions) |
+-------------------+
          |
          v
+-------------------+
|   Database Layer  |
|-------------------|
| - MySQL           |
| - MongoDB         |
+-------------------+
```

## Data flow:

1. Client requests are sent to the appropriate controller (MVC or REST).
2. Controllers invoke methods in the service layer to process the requests.
3. The service layer interacts with the repository layer to perform CRUD operations on the databases.
4. Data is fetched from or saved to MySQL via JPA repositories or to MongoDB via MongoDB repositories.
5. Responses are sent back to the client, either as rendered HTML pages (for MVC) or JSON data (for REST).
