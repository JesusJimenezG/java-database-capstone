// loggedPatient.js 
import { getDoctors } from './services/doctorServices.js';
import { createDoctorCard } from './components/doctorCard.js';
import { filterDoctors } from './services/doctorServices.js';



document.addEventListener("DOMContentLoaded", () => {
  loadDoctorCards();
  populateSpecialtyFilter();
});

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

export function renderDoctorCards(doctors) {
  const contentDiv = document.getElementById("content");
  contentDiv.innerHTML = "";

  doctors.forEach(doctor => {
    const card = createDoctorCard(doctor);
    contentDiv.appendChild(card);
  });

}
