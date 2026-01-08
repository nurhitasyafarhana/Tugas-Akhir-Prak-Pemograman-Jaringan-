const router = require("express").Router();
const { db } = require("../config/firebase");

/* =========================
   STATISTIK HOMEPAGE
========================= */
router.get("/statistik", async (req, res) => {
  try {
    const snapshot = await db.collection("pengaduan").get();

    let total = 0;
    let diproses = 0;
    let selesai = 0;

    snapshot.forEach(doc => {
      const data = doc.data();
      total++;

      if (data.status === "diproses") {
        diproses++;
      }

      if (data.status === "selesai") {
        selesai++;
      }
    });

    const userSnap = await db.collection("pengguna").get();

    res.json({
      status: "berhasil",
      total,
      diproses,
      selesai,
      pengguna: userSnap.size
    });
  } catch (err) {
    res.status(500).json({
      status: "gagal",
      pesan: err.message
    });
  }
});


/* =========================
   LAPORAN SELESAI (HOMEPAGE)
========================= */
router.get("/laporan-selesai", async (req, res) => {
  try {
    const snapshot = await db
      .collection("pengaduan")
      .where("status", "==", "selesai")
      .orderBy("diperbarui_pada", "desc")
      .limit(5)
      .get();

    const data = snapshot.docs.map(doc => ({
      id: doc.id,
      judul: doc.data().judul,
      ringkasan: doc.data().deskripsi?.substring(0, 120) + "...",
      kategori: doc.data().kategori,
      tanggal: doc.data().diperbarui_pada
    }));

    return res.json({
      status: "berhasil",
      data
    });

  } catch (err) {
    console.error("laporan-selesai error:", err);
    return res.status(500).json({
      status: "gagal",
      pesan: err.message
    });
  }
});

module.exports = router;
