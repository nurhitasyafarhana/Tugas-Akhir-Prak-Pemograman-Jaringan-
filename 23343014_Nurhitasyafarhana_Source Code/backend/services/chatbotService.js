// services/chatbotService.js
const { db } = require("../config/firebase");

const intentMap = [
  {
    intent: "cek_status",
    kata: ["status", "cek", "terbaru", "laporan"]
  },
  {
    intent: "cara_lapor",
    kata: ["cara", "mengadu", "pengaduan"]
  },
  {
    intent: "salam",
    kata: ["halo", "hai", "selamat"]
  },
  {
    intent: "bantuan",
    kata: ["bantuan", "help"]
  }
];

const deteksiIntent = (pesan) => {
  pesan = pesan.toLowerCase();

  // tokenisasi kata (bukan substring)
  const tokens = pesan.split(/\s+/);

  let skorTertinggi = 0;
  let intentTerpilih = "tidak_dikenal";

  for (const item of intentMap) {
    let skor = 0;

    for (const k of item.kata) {
      if (tokens.includes(k)) {
        skor++;
      }
    }

    if (skor > skorTertinggi) {
      skorTertinggi = skor;
      intentTerpilih = item.intent;
    }
  }

  return intentTerpilih;
};


exports.prosesPesan = async (pesan, uid) => {
  try {
    const intent = deteksiIntent(pesan);

    switch (intent) {
      case "salam":
        return "Halo! Saya ChatBot SIAGA. Ada yang bisa saya bantu?";

      case "cara_lapor":
        return "Untuk mengirim pengaduan, silakan isi formulir pengaduan dan unggah foto atau pilih berita pendukung.";

      case "cek_status": {
        const snapshot = await db
          .collection("pengaduan")
          .where("id_pelapor", "==", uid)
          .get();

        if (snapshot.empty) {
          return "Anda belum memiliki pengaduan.";
        }

        // ambil laporan terakhir secara manual
        let laporanTerakhir = null;
        snapshot.forEach(doc => {
          const data = doc.data();
          if (
            !laporanTerakhir ||
            data.dibuat_pada.toDate() > laporanTerakhir.dibuat_pada.toDate()
          ) {
            laporanTerakhir = data;
          }
        });

        return `Status pengaduan terakhir Anda: ${laporanTerakhir.status}`;
      }

      case "bantuan":
        return "Anda bisa menanyakan cara melapor atau mengecek status laporan.";

      default:
        return "Maaf, saya belum memahami pesan Anda.";
    }

  } catch (err) {
    console.error("Chatbot error:", err);
    return "Maaf, terjadi kesalahan saat memproses permintaan Anda.";
  }
};
