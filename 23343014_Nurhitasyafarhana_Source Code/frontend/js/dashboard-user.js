const socket = io(API_BASE_URL);
const uid = localStorage.getItem("uid");

// ===== REGISTRASI SOCKET =====
socket.emit("registrasi_user", {
  uid,
  peran: "pelapor"
});

// ===== CHATBOT =====
const boxChatbot = document.getElementById("box-chatbot");

function tambahBubble(teks, pengirim) {
  const div = document.createElement("div");
  div.className = `chat-bubble ${pengirim}`; // ⬅️ INI KUNCI
  div.textContent = teks;
  boxChatbot.appendChild(div);
  boxChatbot.scrollTop = boxChatbot.scrollHeight;
}


// sambutan awal
// tambahBubble("");

function kirimChatbot() {
  const input = document.getElementById("chatbot-input");
  const pesan = input.value.trim();
  if (!pesan) return;

  tambahBubble(pesan, "user");
  socket.emit("chatbot_pesan", { pesan });
  input.value = "";
}

socket.on("chatbot_balasan", (data) => {
  tambahBubble(data.balasan, "bot");
});

// ===== RIWAYAT LAPORAN =====
async function loadRiwayat() {
  const token = localStorage.getItem("token");

  const res = await fetch(`${API_BASE_URL}/api/pengaduan`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  }).then(r => r.json());

  console.log("RESP PENGADUAN:", res);

  const daftar = res.data || [];
  const box = document.getElementById("list-laporan");
  box.innerHTML = "";

  if (!Array.isArray(daftar) || daftar.length === 0) {
    box.innerHTML = "<p>Belum ada laporan.</p>";
    return;
  }

  daftar.forEach(l => {
    const div = document.createElement("div");
    div.className = "laporan-card";

    div.innerHTML = `
      <b>${l.judul || "-"}</b><br>
      Kategori: ${l.kategori || "-"}<br>
      Status: <span class="status ${l.status}">${l.status}</span><br> ${
        l.dibuat_pada?.seconds
          ? new Date(l.dibuat_pada.seconds * 1000).toLocaleString()
          : "-"
      }</small><br>
    `;

    // tombol chat hanya jika diproses
    if (l.status === "diproses" && l.id_pengaduan) {
      const btn = document.createElement("button");
      btn.textContent = "Chat Admin";
      btn.onclick = () => {
        window.location.href = `/chat.html?id=${l.id_pengaduan}`;
      };
      div.appendChild(btn);
    }

    box.appendChild(div);
  });
}
socket.on("status_diperbarui", (data) => {
  console.log("Status laporan berubah:", data);
  loadRiwayat();
});


loadRiwayat();
