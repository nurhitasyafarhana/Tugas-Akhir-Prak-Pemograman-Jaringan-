const socket = io(API_BASE_URL);
let beritaTerpilih = null;
let fotoUploadedUrl = null;
let isUploadingFoto = false;

const $ = id => document.getElementById(id);

/* ================= TOGGLE OPSI ================= */
document.querySelectorAll("input[name=pendukung]").forEach(r => {
  r.addEventListener("change", () => {
    const v = document.querySelector("input[name=pendukung]:checked").value;
    $("opsi-foto").style.display = v === "foto" ? "block" : "none";
    $("opsi-berita").style.display = v === "berita" ? "block" : "none";
  });
});

/* ================= UPLOAD FOTO KE CLOUDINARY ================= */
$("foto").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("File harus berupa gambar");
    e.target.value = "";
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    alert("Ukuran maksimal 5MB");
    e.target.value = "";
    return;
  }

  const status = $("foto-status");
  status.className = "upload-status loading";
  status.textContent = "⏳ Mengupload foto...";
  isUploadingFoto = true;
  fotoUploadedUrl = null;

  try {
    const token = localStorage.getItem("token");

    // 1) Ambil signature
    const sigResp = await fetch(`${API_BASE_URL}/api/upload/tanda-tangan`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    const sigText = await sigResp.text();
    let sig;
    try {
      sig = JSON.parse(sigText);
    } catch {
      console.error("SIGNATURE RESPONSE BUKAN JSON:", sigText);
      throw new Error("Signature endpoint tidak mengirim JSON (kemungkinan kena redirect/login atau error server).");
    }

    if (!sigResp.ok) {
      console.error("SIGNATURE ERROR:", sig);
      throw new Error(sig.pesan || "Gagal ambil signature (cek token/auth).");
    }

    if (!sig.signature || !sig.apiKey || !sig.cloudName || !sig.timestamp) {
      console.error("SIGNATURE TIDAK LENGKAP:", sig);
      throw new Error("Data signature tidak lengkap dari server.");
    }

    // 2) Upload ke Cloudinary
    const fd = new FormData();
    fd.append("file", file);
    fd.append("api_key", sig.apiKey);
    fd.append("timestamp", sig.timestamp);
    fd.append("signature", sig.signature);
    fd.append("folder", "pengaduan");

    const cloudUrl = `https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`;
    const upResp = await fetch(cloudUrl, { method: "POST", body: fd });

    const upText = await upResp.text();
    let up;
    try {
      up = JSON.parse(upText);
    } catch {
      console.error("CLOUDINARY RESPONSE BUKAN JSON:", upText);
      throw new Error("Cloudinary tidak mengirim JSON. Ada error di jaringan atau endpoint salah.");
    }

    if (!upResp.ok) {
      console.error("CLOUDINARY ERROR OBJ:", up);
      // Cloudinary biasanya: up.error.message
      throw new Error(up?.error?.message || "Upload ke Cloudinary gagal (unknown).");
    }

    if (!up.secure_url) {
      console.error("CLOUDINARY BALIK TANPA secure_url:", up);
      throw new Error("Upload sukses tapi tidak ada secure_url (tidak normal).");
    }

    // 3) Sukses
    fotoUploadedUrl = up.secure_url;
    $("preview-img").src = fotoUploadedUrl;
    $("foto-preview").style.display = "block";

    status.className = "upload-status success";
    status.textContent = "✅ Foto berhasil diupload";
  } catch (err) {
    console.error("UPLOAD ERROR:", err);
    status.className = "upload-status error";
    status.textContent = `❌ Upload gagal: ${err.message}`;
    fotoUploadedUrl = null;
    $("foto-preview").style.display = "none";
  } finally {
    isUploadingFoto = false;
  }
});

/* ================= CARI BERITA ================= */
async function cariBerita() {
  const q = $("keyword").value.trim();
  if (!q) return alert("Masukkan keyword berita");

  $("hasil-berita").innerHTML = "🔎 Mencari berita...";

  const r = await fetch(`${API_BASE_URL}/api/berita/cari?q=${encodeURIComponent(q)}`);
  const j = await r.json();

  const c = $("hasil-berita");
  c.innerHTML = "";

  if (!j.data || j.data.length === 0) {
    c.innerHTML = "<i>Tidak ada berita ditemukan</i>";
    return;
  }

  j.data.forEach(b => {
    const d = document.createElement("div");
    d.className = "feature-box";
    d.innerHTML = `
      <b>${b.judul}</b><br>
      <small>${b.sumber}</small><br>
      <button>Pilih</button>
    `;
    d.querySelector("button").onclick = () => {
      beritaTerpilih = b;
      c.innerHTML = `<b>Berita dipilih:</b><br>${b.judul}`;
    };
    c.appendChild(d);
  });
}

/* ================= KIRIM LAPORAN ================= */
async function kirim() {
  const token = localStorage.getItem("token");
  if (!token) return alert("Login ulang");

  if (!$("judul").value.trim()) return alert("Judul wajib diisi");
  if ($("deskripsi").value.trim().length < 20) return alert("Deskripsi minimal 20 karakter");

  const tipe = document.querySelector("input[name=pendukung]:checked").value;

  if (tipe === "foto") {
    if (isUploadingFoto) return alert("Tunggu upload selesai");
    if (!fotoUploadedUrl) return alert("Foto belum berhasil diupload");
  }

  if (tipe === "berita" && !beritaTerpilih) {
    return alert("Pilih berita terlebih dahulu");
  }

  const payload = {
    judul: $("judul").value.trim(),
    deskripsi: $("deskripsi").value.trim(),
    kategori: $("kategori").value,
    lokasi_teks: $("lokasi").value.trim(),
    tipe_pendukung: tipe,
    url_foto: tipe === "foto" ? fotoUploadedUrl : undefined,
    berita: tipe === "berita" ? beritaTerpilih : undefined
  };

  const res = await fetch(`${API_BASE_URL}/api/pengaduan`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  }).then(r => r.json());

  alert("✅ Pengaduan berhasil dikirim");

  window.idPengaduanTerakhir = res.data.id_pengaduan;
  $("btn-chat").style.display = "inline-block";
}

/* ================= STATUS REALTIME ================= */
socket.on("status_diperbarui", d => {
  if (d.status === "diproses") $("btn-chat").disabled = false;
});

/* ================= CHAT ================= */
function bukaChat() {
  window.location.href = `/chat.html?id=${window.idPengaduanTerakhir}`;
}
