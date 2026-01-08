const { db } = require("../config/firebase");

exports.getStatistik = async (req, res) => {
  try {
    const snapshot = await db.collection("pengaduan").get();

    let total = 0;
    let dikirim = 0;
    let diproses = 0;
    let selesai = 0;

    snapshot.forEach(doc => {
      total++;
      const status = doc.data().status;

      if (status === "dikirim") dikirim++;
      else if (status === "diproses") diproses++;
      else if (status === "selesai") selesai++;
    });

    res.json({
      status: "berhasil",
      data: {
        total,
        dikirim,
        diproses,
        selesai
      }
    });

  } catch (err) {
    console.error("Statistik error:", err);
    res.status(500).json({
      status: "gagal",
      pesan: "Gagal mengambil statistik"
    });
  }
};
