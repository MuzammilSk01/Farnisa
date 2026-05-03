const BASE_URL = "http://localhost:4000";
let currentPage = 1;
const pageSize = 5; // per page records
let allAdmissions = [];
let filteredAdmissions = []; // ✅ search results ke liye
let students = []; // Global empty array


document.addEventListener("DOMContentLoaded", () => {

    // ================= Sidebar Menu =================
    document.querySelectorAll(".menu-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".menu-btn").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            document.querySelectorAll(".section").forEach(sec => sec.classList.add("hidden"));
            const target = btn.getAttribute("data-target");
            document.getElementById(target).classList.remove("hidden");
        });
    });

    // Default show Upload section
    document.querySelector(".menu-btn[data-target='upload']").click();

    // ================= Upload Image =================
    const uploadImageForm = document.getElementById("uploadImageForm");
    uploadImageForm?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const file = document.getElementById("image").files[0];
        if (!file) return alert("Please select an image");

        const formData = new FormData();
        formData.append("image", file);

        try {
            const res = await fetch(BASE_URL + "/gallery/upload-image", { method: "POST", body: formData });
            const data = await res.json();
            if (data.success) {
                alert("✅ Image uploaded!");
                loadGallery();
                uploadImageForm.reset();
            }
        } catch (err) {
            console.error(err);
            alert("⚠️ Image upload failed");
        }
    });

    // ================= Upload Video =================
    const uploadVideoForm = document.getElementById("uploadVideoForm");
    uploadVideoForm?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const file = document.getElementById("video").files[0];
        if (!file) return alert("Please select a video");

        const formData = new FormData();
        formData.append("video", file);

        try {
            const res = await fetch(BASE_URL + "/gallery/upload-video", { method: "POST", body: formData });
            const data = await res.json();
            if (data.success) {
                alert("✅ Video uploaded!");
                loadVideos();
                uploadVideoForm.reset();
            }
        } catch (err) {
            console.error(err);
            alert("⚠️ Video upload failed");
        }
    });

    // ================= Load Gallery =================
    async function loadGallery() {
        const galleryDiv = document.getElementById("gallery");
        try {
            const res = await fetch(BASE_URL + "/gallery/images");
            const images = await res.json();
            galleryDiv.innerHTML = "";
            images.forEach(img => {
                const imgEl = document.createElement("img");
                imgEl.src = BASE_URL + img.url;
                imgEl.alt = img.name || "Gallery Image";
                imgEl.style.width = "150px";
                imgEl.style.margin = "5px";
                galleryDiv.appendChild(imgEl);
            });
        } catch (err) {
            console.error(err);
            galleryDiv.innerHTML = "⚠️ Failed to load images";
        }
    }

    async function loadVideos() {
        const videosDiv = document.getElementById("videos");
        try {
            const res = await fetch(BASE_URL + "/gallery/videos");
            const videos = await res.json();
            videosDiv.innerHTML = "";
            videos.forEach(video => {
                const videoEl = document.createElement("video");
                videoEl.src = BASE_URL + video.url;
                videoEl.controls = true;
                videoEl.width = 300;
                videoEl.style.margin = "5px";
                videosDiv.appendChild(videoEl);
            });
        } catch (err) {
            console.error(err);
            videosDiv.innerHTML = "⚠️ Failed to load videos";
        }
    }

    // ================= Load Messages =================
    async function loadMessages() {
        const messageListDiv = document.getElementById("messageList");
        try {
            const res = await fetch(BASE_URL + "/messages");
            const messages = await res.json();
            messageListDiv.innerHTML = "";

            messages.forEach(msg => {
                const div = document.createElement("div");
                div.style.border = "1px solid #ccc";
                div.style.padding = "10px";
                div.style.margin = "5px";
                div.innerHTML = `
                  <p><strong>Name:</strong> ${msg.name}</p>
                  <p><strong>Email:</strong> ${msg.email}</p>
                  <p><strong>Number:</strong> ${msg.number}</p>
                  <p><strong>Subject:</strong> ${msg.subject}</p>
                  <p><strong>Message:</strong> ${msg.message}</p>
                  <small><i>${new Date(msg.date).toLocaleString()}</i></small>
                  <button class="delete-btn" data-id="${msg._id}">🗑 Delete</button>
                `;
                messageListDiv.appendChild(div);
            });

            document.querySelectorAll(".delete-btn").forEach(btn => {
                btn.addEventListener("click", async (e) => {
                    const id = e.target.getAttribute("data-id");
                    if (!confirm("Are you sure?")) return;

                    try {
                        const res = await fetch(`${BASE_URL}/messages/${id}`, { method: "DELETE" });
                        const result = await res.json();
                        if (result.success) {
                            alert("✅ Message deleted");
                            loadMessages();
                        } else {
                            alert("❌ Failed to delete");
                        }
                    } catch (err) {
                        console.error(err);
                        alert("⚠️ Server error");
                    }
                });
            });

        } catch (err) {
            console.error(err);
            messageListDiv.innerHTML = "⚠️ Failed to load messages";
        }
    }

    // ================= Admissions =================
    const admissionForm = document.getElementById("admissionForm");

    // Uppercase inputs
    document.querySelectorAll("#admissionForm input[type=text]").forEach(f => {
        f.addEventListener("input", () => f.value = f.value.toUpperCase());
    });

    // Show / Hide Form
    document.getElementById("openAdmissionForm")?.addEventListener("click", () => {
        document.getElementById("admissionFormContainer").style.display = "block";
    });
    document.getElementById("closeAdmissionForm")?.addEventListener("click", () => {
        document.getElementById("admissionFormContainer").style.display = "none";
    });

    // Submit Admission
    admissionForm?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const formData = new FormData(admissionForm);

        try {
            const res = await fetch(BASE_URL + "/admissions", { method: "POST", body: formData });
            const data = await res.json();
            if (res.ok) {
                alert("✅ Admission submitted!");
                admissionForm.reset();
                await loadAdmissions();
            } else {
                alert("❌ Error: " + data.message);
            }
        } catch (err) {
            console.error(err);
            alert("⚠️ Server error");
        }
    });

    // ================= Load Admissions =================
    // ================= Admissions =================
    async function loadAdmissions() {
        try {
            const res = await fetch(BASE_URL + "/admissions");
            allAdmissions = await res.json();
            filteredAdmissions = []; // reset on load
            currentPage = 1;
            renderTable();
            updateGenderCount();
        } catch (err) {
            console.error(err);
        }
    }

    // Render table with pagination
    function renderTable(data) {
        const tableBody = document.getElementById("admissionTableBody");
        tableBody.innerHTML = "";

        // ✅ dataset decide karo
        const dataset = data || (filteredAdmissions.length > 0 ? filteredAdmissions : allAdmissions);

        if (dataset.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="9">No records found</td></tr>`;
            document.getElementById("pageInfo").innerText = "";
            return;
        }

        const start = (currentPage - 1) * pageSize;
        const end = start + pageSize;
        const pageData = dataset.slice(start, end);

        pageData.forEach((adm, index) => {
            const row = `
              <tr>
                <td>${start + index + 1}</td>
                <td><img src="${BASE_URL}/${adm.studentPhoto}" class="photo-thumb"><br>${adm.studentName}</td>
                <td><img src="${BASE_URL}/${adm.fatherPhoto}" class="photo-thumb"><br>${adm.fatherName}</td>
                <td><img src="${BASE_URL}/${adm.motherPhoto}" class="photo-thumb"><br>${adm.motherName}</td>
                <td>${adm.age}</td>
                <td>${adm.gender}</td>
                <td>${adm.className}</td>
                <td>${adm.phone}</td>
                <td><button onclick="viewAdmission('${adm._id}')">View / Print</button></td>
              </tr>
            `;
            tableBody.innerHTML += row;
        });

        document.getElementById("pageInfo").innerText =
            `Page ${currentPage} of ${Math.ceil(dataset.length / pageSize)}`;
    }

    // ================= Pagination Buttons =================
    document.getElementById("prevPage").addEventListener("click", () => {
        if (currentPage > 1) {
            currentPage--;
            renderTable();
        }
    });

    document.getElementById("nextPage").addEventListener("click", () => {
        const dataset = filteredAdmissions.length > 0 ? filteredAdmissions : allAdmissions;
        if (currentPage < Math.ceil(dataset.length / pageSize)) {
            currentPage++;
            renderTable(dataset);
        }
    });

    async function loadStudents() {
        const res = await fetch("http://localhost:4000/admissions");
        students = await res.json();  // yahan global students update ho jayega
        renderTable(allAdmissions);

    }

    loadStudents();

    // ================= Search Student =================
    // ================= Search Admission =================
    const searchInput = document.getElementById("search");

    if (searchInput) {
        searchInput.addEventListener("input", () => {
            const search = searchInput.value.toUpperCase();

            filteredAdmissions = allAdmissions.filter(a => {
                return (
                    (a.studentName && a.studentName.toUpperCase().includes(search)) ||
                    (a.fatherName && a.fatherName.toUpperCase().includes(search)) ||
                    (a.motherName && a.motherName.toUpperCase().includes(search)) ||
                    (a.phone && a.phone.toString().includes(search)) ||
                    (a.className && a.className.toUpperCase().includes(search))
                );
            });

            currentPage = 1; // reset to first page
            renderTable(filteredAdmissions);
        });
    }




    // ================= View / Print Admission =================
    window.viewAdmission = async function (id) {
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
          <p><strong>Gender:</strong> ${a.gender}</p>
          <p><strong>Class:</strong> ${a.className}</p>
          <p><strong>Address:</strong> ${a.address}</p>
          <p><strong>Phone:</strong> ${a.phone}</p>`;
        document.getElementById("admissionModal").style.display = "flex";
    };

    window.closeModal = function () {
        document.getElementById("admissionModal").style.display = "none";
    };

    window.printAdmission = function () {
        const printContents = document.getElementById("printArea").outerHTML;

        const win = window.open("", "", "width=900,height=700");

        win.document.write(`
    <html>
      <head>
        <title>Admission Form</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            padding: 20px;
            line-height: 1.6;
          }
          .modal-content {
            border: 2px solid #000;
            padding: 20px;
            border-radius: 10px;
            max-width: 800px;
            margin: auto;
          }
          .school-header {
            text-align: center;
            margin-bottom: 20px;
          }
          .school-logo {
            width: 90px;
            height: 90px;
            object-fit: cover;
            margin-bottom: 10px;
          }
          .school-header h2 {
            margin: 5px 0;
            font-size: 22px;
            text-transform: uppercase;
            font-weight: bold;
          }
          .school-header p {
            margin: 0;
            font-size: 14px;
          }
          hr {
            margin: 15px 0;
            border: 1px solid #000;
          }
          .admission-content {
            font-size: 15px;
            margin: 20px 0;
            font-weight: bold;
          }
          .footer {
            display: flex;
            justify-content: space-between;
            margin-top: 40px;
            font-weight: bold;
          }
          .photos {
            display: flex;
            gap: 15px;
            margin: 15px 0;
          }
          .photos img {
            width: 90px;
            height: 90px;
            object-fit: cover;
            border: 1px solid #000;
            border-radius: 8px;
          }
          .close, .print-btn {
            display: none !important;
          }
        </style>
      </head>
      <body>
        ${printContents}
        <script>
          // ✅ Images ko absolute path me convert karo
          document.querySelectorAll("img").forEach(img => {
            if (img.getAttribute("src") && !img.src.startsWith("http")) {
              img.src = window.location.origin + "/" + img.getAttribute("src").replace(/^\\.\\//, "");
            }
          });
        <\/script>
      </body>
    </html>
  `);

        win.document.close();

        // ✅ wait until content + images load
        win.onload = function () {
            win.focus();
            win.print();
        };
    };



    // ================= Gender Count =================
    function updateGenderCount() {
        const maleCount = allAdmissions.filter(a => a.gender === "Male").length;
        const femaleCount = allAdmissions.filter(a => a.gender === "Female").length;
        document.getElementById("genderCount").innerText = `Male: ${maleCount} | Female: ${femaleCount}`;
    }

    // ================= Download Excel =================
    document.getElementById("downloadExcel").addEventListener("click", () => {
        if (allAdmissions.length === 0) {
            alert("No data to download!");
            return;
        }

        const excelData = allAdmissions.map(adm => ({
            "Student Name": adm.studentName,
            // "Student Photo URL": BASE_URL + "/" + adm.studentPhoto,
            "Father Name": adm.fatherName,
            // "Father Photo URL": BASE_URL + "/" + adm.fatherPhoto,
            "Mother Name": adm.motherName,
            // "Mother Photo URL": BASE_URL + "/" + adm.motherPhoto,
            "Age": adm.age,
            "Gender": adm.gender,
            "Class": adm.className,
            "Address": adm.address,
            "Phone": adm.phone
        }));

        const worksheet = XLSX.utils.json_to_sheet(excelData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Admissions");
        XLSX.writeFile(workbook, "Admissions.xlsx");
    });

    // const BASE_URL = "http://localhost:4000"; // अपने backend का URL डालो

    // ================= Load Teachers =================
    async function loadTeachers() {
        try {
            const res = await fetch(`${BASE_URL}/api/teachers`);
            const teachers = await res.json();

            const container = document.getElementById("teacherContainer");
            container.innerHTML = "";

            teachers.forEach(t => {
                const card = document.createElement("div");
                card.className = "teacher-card";
                card.innerHTML = `
                <img src="${BASE_URL}${t.image}" alt="${t.name}" width="80">
                <h3>${t.name}</h3>
                <button class="delete-btn" data-id="${t._id}">🗑️ Delete</button>`;

                // Delete button listener
                card.querySelector(".delete-btn").addEventListener("click", () => {
                    deleteTeacher(t._id);
                });

                container.appendChild(card);
            });
        } catch (err) {
            console.error("❌ Failed to load teachers:", err);
        }
    }

    // ================= Add Teacher =================
    document.getElementById("teacherForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);

        try {
            const res = await fetch(`${BASE_URL}/api/teachers`, {
                method: "POST",
                body: formData
            });
            const data = await res.json();

            if (data.success) {   // ✅ अब backend से आएगा
                alert("✅ Teacher Added");
                e.target.reset();   // ✅ form clear
                document.getElementById("teacherFormContainer").style.display = "none"; // ✅ form hide
                loadTeachers();     // ✅ list refresh
            } else {
                alert("❌ Failed to add teacher");
            }
        } catch (err) {
            console.error("❌ Error adding teacher:", err);
        }
    });


    // ================= Delete Teacher =================
    async function deleteTeacher(id) {
        if (!confirm("Are you sure you want to delete this teacher?")) return;

        try {
            const res = await fetch(`${BASE_URL}/api/teachers/${id}`, {
                method: "DELETE"
            });
            const data = await res.json();

            if (data.success) {
                alert("🗑️ Teacher Deleted");
                loadTeachers();
            } else {
                alert("❌ Failed to delete teacher");
            }
        } catch (err) {
            console.error("❌ Error deleting teacher:", err);
        }
    }

    // ================= Open/Close Teacher Form =================
    document.getElementById("openTeacherForm").addEventListener("click", () => {
        document.getElementById("teacherFormContainer").style.display = "block";
    });

    document.getElementById("closeTeacherForm").addEventListener("click", () => {
        document.getElementById("teacherFormContainer").style.display = "none";
    });

    // ================= Init =================
    window.addEventListener("DOMContentLoaded", loadTeachers);

    // ================= Initial Loads =================
    loadGallery();
    loadVideos();
    loadMessages();
    loadAdmissions();
    loadTeachers();
});
