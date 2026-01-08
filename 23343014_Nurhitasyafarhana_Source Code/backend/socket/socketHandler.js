// socket/socketHandler.js
const { prosesPesan } = require("../services/chatbotService");
const { db } = require("../config/firebase");

module.exports = (io) => {
  io.on("connection", (socket) => {
    console.log("🔌 Socket connected:", socket.id);

    /* ===============================
       REGISTRASI USER (UID)
    ================================ */
    socket.on("registrasi_user", (data) => {
      socket.uid = data.uid;
      socket.peran = data.peran; // "pelapor" | "admin"
      console.log(`👤 User ${socket.uid} (${socket.peran}) terdaftar`);
    });

    /* ===============================
       CHATBOT (HUMAN → ROBOT)
    ================================ */
    socket.on("chatbot_pesan", async (data) => {
      if (!socket.uid) {
        return socket.emit("chatbot_balasan", {
          balasan: "Silakan login terlebih dahulu."
        });
      }

      try {
        const balasan = await prosesPesan(data.pesan, socket.uid);
        socket.emit("chatbot_balasan", { balasan });
      } catch (err) {
        socket.emit("chatbot_balasan", {
          balasan: "Terjadi kesalahan pada sistem."
        });
      }
    });

    /* ===============================
       JOIN ROOM CHAT LAPORAN
    ================================ */
    socket.on("join_room", (data) => {
      /*
        data = {
          id_pengaduan
        }
      */
      if (!socket.uid) return;

      const room = `chat_${data.id_pengaduan}`;
      socket.join(room);
      console.log(`📥 ${socket.uid} join room ${room}`);
    });

    /* ===============================
       CHAT HUMAN ↔ HUMAN
    ================================ */
    socket.on("kirim_pesan", async (data) => {
  if (!socket.uid || !socket.peran) return;
  if (!data.id_pengaduan || !data.isi) return;

  try {
    const pesanData = {
      isi: data.isi,
      pengirim: socket.peran,
      uid: socket.uid,
      waktu: new Date()
    };

    const chatRef = db.collection("chat").doc(data.id_pengaduan);

    /* ===== 1. PASTIKAN DOKUMEN INDUK ADA ===== */
    await chatRef.set(
      {
        id_pengaduan: data.id_pengaduan,
        dibuat_pada: new Date()
      },
      { merge: true }
    );

    /* ===== 2. SIMPAN PESAN ===== */
    await chatRef
      .collection("pesan")
      .add(pesanData);

    /* ===== 3. UPDATE PENGADUAN (INBOX ADMIN) ===== */
    await db.collection("pengaduan")
      .doc(data.id_pengaduan)
      .update({
        pesan_terakhir: {
          isi: data.isi,
          pengirim: socket.peran,
          waktu: new Date()
        },
        ada_pesan_baru: socket.peran === "pelapor"
      });

    /* ===== 4. EMIT REAL-TIME ===== */
    io.to(`chat_${data.id_pengaduan}`).emit("pesan_baru", {
      id_pengaduan: data.id_pengaduan,
      ...pesanData
    });

    console.log("💾 Pesan tersimpan ke Firestore:", data.id_pengaduan);

  } catch (err) {
    console.error("❌ Gagal simpan chat:", err);
  }
}

  
  );

    socket.on("disconnect", () => {
      console.log("❌ Socket disconnected:", socket.id);
    });
  });
};
