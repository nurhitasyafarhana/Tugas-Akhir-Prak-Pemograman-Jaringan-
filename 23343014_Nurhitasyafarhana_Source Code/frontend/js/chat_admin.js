const socket = io(API_BASE_URL);
const params = new URLSearchParams(window.location.search);
const idPengaduan = params.get("id");

if (!idPengaduan) {
  alert("ID pengaduan tidak ditemukan");
}

// ===== IDENTITAS =====
const uid = localStorage.getItem("uid");
const token = localStorage.getItem("token");
const peran = "admin";

// ===== REGISTRASI =====
socket.emit("registrasi_user", {
  uid,
  peran
});

// ===== JOIN ROOM =====
socket.emit("join_room", {
  id_pengaduan: idPengaduan
});

const boxChat = document.getElementById("box-chat");

// ===== RENDER PESAN =====
function tampilkanPesan(data) {
  const div = document.createElement("div");
  div.className = `bubble ${data.pengirim}`;
  div.innerHTML = `<b>${data.pengirim}:</b> ${data.isi}`;
  boxChat.appendChild(div);
  boxChat.scrollTop = boxChat.scrollHeight;
}

// ===== LOAD HISTORI =====
async function loadHistori() {
  const res = await fetch(`${API_BASE_URL}/api/chat/${idPengaduan}`, {
    headers: { Authorization: `Bearer ${token}` }
  }).then(r => r.json());

  if (!res.data) return;
  res.data.forEach(tampilkanPesan);
}

loadHistori();

// ===== KIRIM PESAN =====
function kirimPesan() {
  const input = document.getElementById("pesan");
  const isi = input.value.trim();
  if (!isi) return;

  // tampilkan langsung (optimistic UI)
  tampilkanPesan({
    pengirim: peran,
    isi
  });

  socket.emit("kirim_pesan", {
    id_pengaduan: idPengaduan,
    isi
  });

  input.value = "";
}

// ===== TERIMA PESAN =====
socket.on("pesan_baru", (data) => {
  // cegah render pesan sendiri dua kali
  if (data.uid === uid) return;
  if (data.id_pengaduan !== idPengaduan) return;

  tampilkanPesan(data);
});
