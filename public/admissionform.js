const BASE_URL = "http://localhost:4000";

// Make text inputs uppercase
document.querySelectorAll("#admissionForm input[type=text]").forEach(f => {
    f.addEventListener("input", () => f.value = f.value.toUpperCase());
});

// Show Admission Form
document.getElementById("openAdmissionForm").addEventListener("click", () => {
    document.getElementById("admissionFormContainer").style.display = "block";
});

// Hide Admission Form (only when Cancel pressed)
document.getElementById("closeAdmissionForm").addEventListener("click", () => {
    document.getElementById("admissionFormContainer").style.display = "none";
});

// Submit Admission Form
document.getElementById("admissionForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    e.stopPropagation();

    const formData = new FormData();
    formData.append("studentName", document.getElementById("studentName").value);
    formData.append("fatherName", document.getElementById("fatherName").value);
    formData.append("motherName", document.getElementById("motherName").value);
    formData.append("age", document.getElementById("age").value);
    formData.append("className", document.getElementById("className").value);
    formData.append("address", document.getElementById("address").value);
    formData.append("phone", document.getElementById("phone").value);
    formData.append("studentPhoto", document.getElementById("studentPhoto").files[0]);
    formData.append("fatherPhoto", document.getElementById("fatherPhoto").files[0]);
    formData.append("motherPhoto", document.getElementById("motherPhoto").files[0]);

    try {
        const res = await fetch(BASE_URL + "/admissions", {
            method: "POST",
            body: formData
        });
        const data = await res.json();
        if (res.ok) {
            alert("Admission submitted!");
            document.getElementById("admissionForm").reset();
            loadAdmissions();
        } else {
            alert("Error: " + data.message);
        }
    } catch (err) {
        console.error(err);
        alert("Server error");
    }
});

// Load Admissions (default table load)
async function loadAdmissions() {
    try {
        const res = await fetch(BASE_URL + "/admissions");
        const admissions = await res.json();
        renderTable(admissions);
    } catch (err) {
        console.error(err);
    }
}

// 🔍 Search admissions by multiple fields
const searchInput = document.getElementById("search");
if (searchInput) {
    searchInput.addEventListener("input", async () => {
        const query = searchInput.value.trim();
        const res = await fetch(`${BASE_URL}/admissions/search?q=${query}`);
        const data = await res.json();
        renderTable(data);
    });
}

// 📌 Function to render admissions in table
function renderTable(admissions) {
    const tableBody = document.getElementById("admissionTableBody");
    tableBody.innerHTML = "";

    if (admissions.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="7">No records found</td></tr>`;
        return;
    }

    admissions.forEach(adm => {
        const row = `
          <tr>
            <td><img src="${BASE_URL}/${adm.studentPhoto}" class="photo-thumb"><br>${adm.studentName}</td>
            <td><img src="${BASE_URL}/${adm.fatherPhoto}" class="photo-thumb"><br>${adm.fatherName}</td>
            <td><img src="${BASE_URL}/${adm.motherPhoto}" class="photo-thumb"><br>${adm.motherName}</td>
            <td>${adm.age}</td>
            <td>${adm.className}</td>
            <td>${adm.phone}</td>
            <td><button onclick="viewAdmission('${adm._id}')">View / Print</button></td>
          </tr>
        `;
        tableBody.innerHTML += row;
    });
}

// View Admission Modal
async function viewAdmission(id) {
    const res = await fetch(BASE_URL + "/admissions/" + id);
    const a = await res.json();
    document.getElementById("admissionDetails").innerHTML = `
      <div class="photos">
        <img src="${BASE_URL}/${a.studentPhoto}" alt="Student">
        <img src="${BASE_URL}/${a.fatherPhoto}" alt="Father">
        <img src="${BASE_URL}/${a.motherPhoto}" alt="Mother">
      </div>
      <p><strong>Student:</strong> ${a.studentName}</p>
      <p><strong>Father:</strong> ${a.fatherName}</p>
      <p><strong>Mother:</strong> ${a.motherName}</p>
      <p><strong>Age:</strong> ${a.age}</p>
      <p><strong>Class:</strong> ${a.className}</p>
      <p><strong>Address:</strong> ${a.address}</p>
      <p><strong>Phone:</strong> ${a.phone}</p>`;

    document.getElementById("admissionModal").style.display = "flex";
}

function closeModal() {
    document.getElementById("admissionModal").style.display = "none";
}

// Print Admission
function printAdmission() {
    const printContents = document.getElementById("printArea").innerHTML;
    const win = window.open("", "", "width=800,height=600");
    win.document.write(`<html><head><title>Admission</title></head><body>${printContents}</body></html>`);
    win.document.close();
    win.print();
}

// On page load
window.addEventListener("DOMContentLoaded", () => {
    loadAdmissions();
});
