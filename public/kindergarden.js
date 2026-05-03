// let loginForm = document.querySelector('.login-form');

// document.querySelector('#login-btn').onclick = () => {
//     loginForm.classList.toggle('active');
//     navbar.classList.remove("active");
// }

// gallery section
// LightGallery(document.querySelector('.gallery .gallery-container'));

//

// let navbar = document.querySelector(".navbar");

// document.querySelector("#menu-btn").onclick = () => {
//     navbar.classList.toggle("active");
//     loginForm.classList.remove('active');
// }

// window.onscroll = () => {
//     loginForm.classList.remove('active');
//     navbar.classList.remove("active");
// }

const BASE_URL = "http://localhost:4000"; // Backend URL

async function loadGallery() {
    try {
        const res = await fetch(BASE_URL + "/gallery/images"); // backend images endpoint
        const images = await res.json(); // assume [{url: "/uploads/images/abc.jpg"}]

        const galleryContainer = document.getElementById("dynamic-gallery");
        if (!galleryContainer) return;

        galleryContainer.innerHTML = images.map(img => `
            <a href="${BASE_URL + img.url}" class="box">
                <img src="${BASE_URL + img.url}" alt="Gallery Image">
                <div class="icon"><i class="fas fa-plus"></i></div>
            </a>
        `).join("");
    } catch (err) {
        console.error("Failed to load gallery:", err);
        document.getElementById("dynamic-gallery").innerHTML = "Failed to load images.";
    }
}

// const BASE_URL = "http://localhost:4000"; // backend URL

async function loadVideos() {
    try {
        const res = await fetch(BASE_URL + "/gallery/videos"); // backend videos endpoint
        const videos = await res.json(); // assume [{url: "/uploads/videos/video1.mp4"}, ...]

        const videosContainer = document.getElementById("dynamic-videos");
        if (!videosContainer) return;

        videosContainer.innerHTML = videos.map(v => `
            <div class="box">
                <video width="250" controls>
                    <source src="${BASE_URL + v.url}" type="video/mp4">
                    Your browser does not support HTML video.
                </video>
            </div>
        `).join("");
    } catch (err) {
        console.error("Failed to load videos:", err);
        document.getElementById("dynamic-videos").innerHTML = "Failed to load videos.";
    }
}

// Messages

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("contactForm");

    if (form) {
        form.addEventListener("submit", async (e) => {
            e.preventDefault();

            const data = {
                name: document.getElementById("name").value,
                email: document.getElementById("email").value,
                number: document.getElementById("number").value,
                subject: document.getElementById("subject").value,
                message: document.getElementById("message").value
            };

            try {
                const res = await fetch("http://localhost:4000/messages", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(data)
                });

                const result = await res.json();
                if (result.success) {
                    alert("✅ Message sent successfully!");
                    form.reset();
                } else {
                    alert("❌ Failed to send message");
                }
            } catch (err) {
                console.error(err);
                alert("⚠️ Server error");
            }
        });
    }
});



// const BASE_URL = "http://localhost:5000"; // backend ka URL

async function loadTeachers() {
    try {
        const res = await fetch(`${BASE_URL}/api/teachers`);
        const teachers = await res.json();

        const container = document.querySelector("#teacher .box-container");
        container.innerHTML = ""; // purana data clear

        teachers.forEach(t => {
            const div = document.createElement("div");
            div.className = "box";
            div.innerHTML = `
          <img src="${BASE_URL}${t.image}" alt="${t.name}">
          <h3>${t.name}</h3>
          <div class="social">
            <a href="${t.facebook || '#'}" target="_blank"><i class="fa-brands fa-facebook"></i></a>
            <a href="${t.instagram || '#'}" target="_blank"><i class="fa-brands fa-instagram"></i></a>
            <a href="${t.whatsapp ? 'https://wa.me/' + t.whatsapp : '#'}" target="_blank"><i class="fa-brands fa-whatsapp"></i></a>
          </div>
        `;
            container.appendChild(div);
        });
    } catch (err) {
        console.error("❌ Teachers load error:", err);
    }
}

// page load hote hi call ho
document.addEventListener("DOMContentLoaded", loadTeachers);



// Call on page load
loadGallery();
loadVideos();
loadTeachers();
