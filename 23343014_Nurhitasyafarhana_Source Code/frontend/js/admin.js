// js/admin.js
const peran = localStorage.getItem("peran");
if (peran !== "admin") {
  alert("Akses hanya untuk admin");
  window.location.href = "pengaduan.html";
}

async function load() {
  const token = localStorage.getItem("token");
  const res = await fetch(`${API_BASE_URL}/api/admin/pengaduan`, {
    headers: { Authorization: `Bearer ${token}` }
  }).then(r => r.json());
  data.textContent = JSON.stringify(res, null, 2);
}
