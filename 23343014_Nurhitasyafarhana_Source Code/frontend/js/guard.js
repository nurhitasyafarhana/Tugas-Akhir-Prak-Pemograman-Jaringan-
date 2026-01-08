// js/guard.js
(async function proteksi() {
  // pastikan config.js sudah loaded
  if (typeof API_BASE_URL === "undefined") {
    console.error("API_BASE_URL belum ada. Pastikan config.js dimuat sebelum guard.js");
    return;
  }

  const token = localStorage.getItem("token");
  if (!token) {
    window.location.href = "login.html";
    return;
  }

  try {
    const res = await fetch(`${API_BASE_URL}/api/autentikasi/cek`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (!res.ok) throw new Error("Token invalid");

    const data = await res.json();
    localStorage.setItem("peran", data.peran);
  } catch (e) {
    console.warn("Guard gagal:", e.message);
    localStorage.clear();
    window.location.href = "login.html";
  }
})();

function logout() {
  localStorage.clear();
  if (window.firebase && firebase.auth) firebase.auth().signOut();
  window.location.href = "login.html";
}
