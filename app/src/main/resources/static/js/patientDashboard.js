// patientDashboard.js
import { getDoctors, filterDoctors } from './services/doctorServices.js';
import { openModal } from './components/modals.js';
import { createDoctorCard } from './components/doctorCard.js';
import { patientSignup, patientLogin } from './services/patientServices.js';

document.addEventListener("DOMContentLoaded", () => {
  loadDoctorCards();
  populateSpecialtyFilter();
});

document.addEventListener("DOMContentLoaded", () => {
  const btn = document.getElementById("patientSignup");
  if (btn) {
    btn.addEventListener("click", () => openModal("patientSignup"));
  }
});

document.addEventListener("DOMContentLoaded", () => {
  const loginBtn = document.getElementById("patientLogin")
  if (loginBtn) {
    loginBtn.addEventListener("click", () => {
      openModal("patientLogin")
    })
  }
})

function loadDoctorCards() {
  getDoctors()
    .then(doctors => {
      const contentDiv = document.getElementById("content");
      contentDiv.innerHTML = "";

      doctors.forEach(doctor => {
        const card = createDoctorCard(doctor);
        contentDiv.appendChild(card);
      });
    })
    .catch(error => {
      console.error("Failed to load doctors:", error);
    });
}

function populateSpecialtyFilter() {
  getDoctors()
    .then(doctors => {
      const specialtySet = new Set();
      doctors.forEach(doctor => {
        if (doctor.specialty) {
          specialtySet.add(doctor.specialty);
        }
      });
      
      const filterSpecialty = document.getElementById("filterSpecialty");
      if (filterSpecialty) {
        specialtySet.forEach(specialty => {
          const option = document.createElement("option");
          option.value = specialty;
          option.textContent = specialty.charAt(0).toUpperCase() + specialty.slice(1);
          filterSpecialty.appendChild(option);
        });
      }
    })
    .catch(error => {
      console.error("Failed to populate specialty filter:", error);
    });
}

// Filter Input
const searchBar = document.getElementById("searchBar");
if (searchBar) searchBar.addEventListener("input", filterDoctorsOnChange);

const searchBtn = document.getElementById("searchBtn");
if (searchBtn) searchBtn.addEventListener("click", filterDoctorsOnChange);

const filterTime = document.getElementById("filterTime");
if (filterTime) filterTime.addEventListener("change", filterDoctorsOnChange);

const filterSpecialty = document.getElementById("filterSpecialty");
if (filterSpecialty) filterSpecialty.addEventListener("change", filterDoctorsOnChange);

function filterDoctorsOnChange() {
  const searchBar = document.getElementById("searchBar").value.trim();
  const filterTime = document.getElementById("filterTime").value;
  const filterSpecialty = document.getElementById("filterSpecialty").value;

  const name = searchBar.length > 0 ? searchBar : null;
  const time = filterTime.length > 0 ? filterTime : null;
  const specialty = filterSpecialty.length > 0 ? filterSpecialty : null;

  filterDoctors(name, time, specialty)
    .then(response => {
      const doctors = response.doctors;
      const contentDiv = document.getElementById("content");
      contentDiv.innerHTML = "";

      if (doctors.length > 0) {
        console.log(doctors);
        doctors.forEach(doctor => {
          const card = createDoctorCard(doctor);
          contentDiv.appendChild(card);
        });
      } else {
        contentDiv.innerHTML = "<p>No doctors found with the given filters.</p>";
        console.log("Nothing");
      }
    })
    .catch(error => {
      console.error("Failed to filter doctors:", error);
      alert("❌ An error occurred while filtering doctors.");
    });
}

window.signupPatient = async function () {
  try {
    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const phone = document.getElementById("phone").value;
    const address = document.getElementById("address").value;

    const data = { name, email, password, phone, address };
    const { success, message } = await patientSignup(data);
    if (success) {
      alert(message);
      document.getElementById("modal").style.display = "none";
      window.location.reload();
    }
    else alert(message);
  } catch (error) {
    console.error("Signup failed:", error);
    alert("❌ An error occurred while signing up.");
  }
};

window.loginPatient = async function () {
  try {
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    const data = {
      identifier: email,
      password: password
    }
    console.log("loginPatient :: ", data)
    const response = await patientLogin(data);
    console.log("Status Code:", response.status);
    console.log("Response OK:", response.ok);
    if (response.ok) {
      const result = await response.json();
      console.log(result);
      localStorage.setItem('token', result.token);
      // Close modal before redirect
      const modal = document.getElementById('modal');
      if (modal) {
        modal.style.display = 'none';
      }
      selectRole('loggedPatient');
    } else {
      alert('❌ Invalid credentials!');
    }
  }
  catch (error) {
    alert("❌ Failed to Login : " + error.message);
    console.log("Error :: loginPatient :: ", error)
  }
}
