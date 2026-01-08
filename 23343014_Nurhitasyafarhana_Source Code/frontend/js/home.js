async function loadLaporanSelesai() {
  const res = await fetch(`${API_BASE_URL}/api/publik/laporan-selesai`);
  const json = await res.json();

  const container = document.getElementById("laporan-selesai");
  container.innerHTML = "";

  if (json.data.length === 0) {
    container.innerHTML = "<p>Belum ada laporan yang ditangani.</p>";
    return;
  }

  json.data.forEach(laporan => {
    const div = document.createElement("div");
    div.className = "feature-box";
    div.innerHTML = `
      <h4>${laporan.judul}</h4>
      <p>${laporan.ringkasan}</p>
      <small>
        <i class="fa-solid fa-tag"></i> ${laporan.kategori} |
        <i class="fa-solid fa-calendar"></i> ${new Date(laporan.tanggal.seconds * 1000).toLocaleDateString()}
      </small>
      <br>
      <span class="badge selesai">SELESAI</span>
    `;
    container.appendChild(div);
  });
}

loadLaporanSelesai();
