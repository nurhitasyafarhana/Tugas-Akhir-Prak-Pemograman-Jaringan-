// js/auth.js

// GANTI dengan config Firebase kamu
const firebaseConfig = {
  apiKey: "AIzaSyBJHXyVTCKBdqN8BGTSQMNRfhwryWGUx7o",
  authDomain: "pengaduan-masyarakat-e8e3c.firebaseapp.com",
  projectId: "pengaduan-masyarakat-e8e3c",
  storageBucket: "pengaduan-masyarakat-e8e3c.firebasestorage.app",
  messagingSenderId: "689123565894",
  appId: "1:689123565894:web:f639b6bf204c720a108547",
  measurementId: "G-Y38919LYKV"
};
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();

// ======================
// LOGIN
// ======================
async function login() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  try {
    const cred = await auth.signInWithEmailAndPassword(email, password);
    const token = await cred.user.getIdToken();

    localStorage.setItem("token", token);
    localStorage.setItem("uid", cred.user.uid);

    // cek role ke server
    const res = await fetch(`${API_BASE_URL}/api/autentikasi/cek`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();

    localStorage.setItem("peran", data.peran);

    // redirect sesuai peran
    if (data.peran === "admin") {
      window.location.href = "dashboard-admin.html";
    } else {
      window.location.href = "dashboard-user.html";
    }

  } catch (err) {
    document.getElementById("info").textContent = err.message;
  }
}

// ======================
// REGISTER
// ======================
async function register() {
  const nama = document.getElementById("nama").value;
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  if (!nama || !email || !password) {
    info.textContent = "Semua field wajib diisi";
    return;
  }

  try {
    const cred = await auth.createUserWithEmailAndPassword(email, password);
    const token = await cred.user.getIdToken();

    // simpan user ke Firestore via API
    await fetch(`${API_BASE_URL}/api/pengguna`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        nama_lengkap: nama,
        peran: "masyarakat"
      })
    });

    info.textContent = "Registrasi berhasil. Silakan login.";
    setTimeout(() => {
      window.location.href = "login.html";
    }, 1000);

  } catch (err) {
    info.textContent = err.message;
  }
}

// ======================
// LOGOUT
// ======================
function logout() {
  localStorage.clear();
  auth.signOut();
  window.location.href = "login.html";
}
