const { db } = require("../config/firebase");

exports.statistikPublik = async (req, res) => {
  try {
    const snap = await db.collection("pengaduan").get();

    let total = 0, proses = 0, selesai = 0;

    snap.forEach(d => {
      total++;
      const s = d.data().status;
      if (s === "diproses") proses++;
      if (s === "selesai") selesai++;
    });

    const userSnap = await db.collection("pengguna").get();

    res.json({
      total,
      proses,
      selesai,
      user: userSnap.size
    });
  } catch (e) {
    res.status(500).json({ pesan: "Gagal ambil statistik" });
  }
};

exports.laporanSelesai = async (req, res) => {
  try {
    const snap = await db
      .collection("pengaduan")
      .where("status", "==", "selesai")
      .orderBy("dibuat_pada", "desc")
      .limit(6)
      .get();

    const data = snap.docs.map(d => ({
      id: d.id,
      ...d.data()
    }));

    res.json(data);
  } catch (e) {
    res.status(500).json({ pesan: "Gagal ambil laporan selesai" });
  }
};
