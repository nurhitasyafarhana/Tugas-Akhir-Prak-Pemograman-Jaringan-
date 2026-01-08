const { db } = require("../config/firebase");

exports.daftarLaporan = async (req, res) => {
  try {
    let query = db.collection("pengaduan");

    // filter status jika ada
    if (req.query.status) {
      query = query.where("status", "==", req.query.status);
    }

    const snapshot = await query
      .orderBy("dibuat_pada", "desc")
      .get();

    const data = snapshot.docs.map(doc => ({
      id_pengaduan: doc.id,
      ...doc.data()
    }));

    res.json({
      status: "berhasil",
      data
    });

  } catch (err) {
    console.error("Admin daftar laporan error:", err);
    res.status(500).json({
      status: "gagal",
      pesan: "Gagal mengambil data laporan"
    });
  }
};
