/* ======================================================
   HOMEPAGE SIAGA — PUBLIC
====================================================== */

/* ===============================
   LOAD STATISTIK UMUM
================================ */
async function loadStatistik() {
  try {
    const res = await fetch(`${API_BASE_URL}/api/publik/statistik`);
    const json = await res.json();

    console.log("STATISTIK:", json);

    if (json.status !== "berhasil") {
      console.warn("Gagal memuat statistik");
      return;
    }

    document.getElementById("stat-total").textContent   = json.total ?? 0;
    document.getElementById("stat-proses").textContent  = json.proses ?? 0;
    document.getElementById("stat-selesai").textContent = json.selesai ?? 0;
    document.getElementById("stat-user").textContent    = json.pengguna ?? 0;

  } catch (err) {
    console.error("Error loadStatistik:", err);
  }
}

/* ===============================
   LOAD LAPORAN SELESAI
================================ */
async function loadLaporanSelesai() {
  try {
    const res = await fetch(`${API_BASE_URL}/api/publik/laporan-selesai`);
    const json = await res.json();

    console.log("LAPORAN SELESAI:", json);

    const box = document.getElementById("laporan-selesai");
    box.innerHTML = "";

    if (json.status !== "berhasil" || !Array.isArray(json.data)) {
      box.innerHTML = `
        <div class="empty-state">
          <i class="fa-solid fa-circle-exclamation"></i>
          <p>Gagal memuat laporan.</p>
        </div>
      `;
      return;
    }

    if (json.data.length === 0) {
      box.innerHTML = `
        <div class="empty-state">
          <i class="fa-solid fa-inbox"></i>
          <p>Belum ada laporan yang selesai.</p>
        </div>
      `;
      return;
    }

    json.data.forEach(l => {
      const el = document.createElement("div");
      el.className = "laporan-card";

      el.innerHTML = `
        <div class="laporan-header">
          <div>
            <div class="laporan-title">${l.judul ?? "-"}</div>
            <p style="margin-top:8px; color:#666; font-size:14px;">
              ${l.ringkasan ?? ""}
            </p>
          </div>
          <span class="badge selesai">Selesai</span>
        </div>
      `;

      box.appendChild(el);
    });

  } catch (err) {
    console.error("Error loadLaporanSelesai:", err);
  }
}

/* ===============================
   INIT HOMEPAGE
================================ */
document.addEventListener("DOMContentLoaded", () => {
  loadStatistik();
  loadLaporanSelesai();
});
