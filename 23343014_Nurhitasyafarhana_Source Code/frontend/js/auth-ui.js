const nav = document.getElementById("nav-auth");
const role = localStorage.getItem("role");

if (!role) {
  nav.innerHTML = `
    <a href="login.html">Login</a>
    <a href="register.html">Daftar</a>
  `;
} else if (role === "admin") {
  nav.innerHTML = `
    <a href="dashboard-admin.html">Dashboard Admin</a>
    <a href="#" onclick="logout()">Logout</a>
  `;
} else {
  nav.innerHTML = `
    <a href="dashboard-user.html">Dashboard Saya</a>
    <a href="#" onclick="logout()">Logout</a>
  `;
}
