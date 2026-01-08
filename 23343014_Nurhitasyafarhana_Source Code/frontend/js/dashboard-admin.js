const socket = io(API_BASE_URL);
const uid = localStorage.getItem("uid");
const token = localStorage.getItem("token");

// registrasi admin ke socket
socket.emit("registrasi_user", {
  uid,
  peran: "admin"
});

/* ===============================
   A. STATISTIK
================================ */
async function loadStatistik() {
  const res = await fetch(`${API_BASE_URL}/api/statistik`, {
    headers: { Authorization: `Bearer ${token}` }
  }).then(r => r.json());

  console.log("RESP STATISTIK:", res);

  const data = res.data || {};

  const box = document.getElementById("statistik");
  box.innerHTML = `
    Total: ${data.total || 0}<br>
    Dikirim: ${data.dikirim || 0}<br>
    Diproses: ${data.diproses || 0}<br>
    Selesai: ${data.selesai || 0}
  `;
}


/* ===============================
   B. LAPORAN MASUK
================================ */
async function loadLaporan() {
  const res = await fetch(`${API_BASE_URL}/api/admin/laporan`, {
    headers: { Authorization: `Bearer ${token}` }
  }).then(r => r.json());

  const box = document.getElementById("list-laporan-admin");
  box.innerHTML = "";

  res.data.forEach(l => {
    const div = document.createElement("div");
    div.className = "laporan-card";
    div.innerHTML = `
      <b>${l.judul}</b><br>
      Kategori: ${l.kategori}<br>
      Status: <b>${l.status}</b><br>
    `;

    const select = document.createElement("select");
    ["dikirim", "diproses", "selesai"].forEach(s => {
      const opt = document.createElement("option");
      opt.value = s;
      opt.textContent = s;
      if (s === l.status) opt.selected = true;
      select.appendChild(opt);
    });

    select.onchange = async () => {
      await fetch(`${API_BASE_URL}/api/pengaduan/${l.id_pengaduan}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status_baru: select.value })
      });

      alert("Status diperbarui");
      loadLaporan();
      loadChatList();
    };

    div.appendChild(select);
    box.appendChild(div);
  });
}

/* ===============================
   C. CHAT LIST (LAPORAN DIPROSES)
================================ */
async function loadChatList() {
  const token = localStorage.getItem("token");

  const res = await fetch(`${API_BASE_URL}/api/admin/laporan?status=diproses`, {
    headers: { Authorization: `Bearer ${token}` }
  }).then(r => r.json());

  const box = document.getElementById("list-chat-admin");
  box.innerHTML = "";

  if (!res.data || res.data.length === 0) {
    box.innerHTML = "<p>Tidak ada chat aktif.</p>";
    return;
  }

  res.data.forEach(l => {
    const div = document.createElement("div");
    div.className = "laporan-card";

    div.innerHTML = `
      <b>${l.judul}</b><br>
      <small>Status: ${l.status}</small><br>
    `;

    // ===== TOMBOL CHAT =====
    const btn = document.createElement("button");
    btn.innerHTML = `<i class="fa-solid fa-comment"></i> Buka Chat`;
    btn.onclick = () => {
      window.location.href = `/chat-admin.html?id=${l.id_pengaduan}`;
    };

    div.appendChild(btn);
    box.appendChild(div);
  });
}



// REAL-TIME UPDATE
socket.on("status_diperbarui", () => {
  console.log("🔄 Status diperbarui, reload data admin");
  loadStatistik();
  loadLaporan();
  loadChatList();
});

// load semua
loadStatistik();
loadLaporan();
loadChatList();
