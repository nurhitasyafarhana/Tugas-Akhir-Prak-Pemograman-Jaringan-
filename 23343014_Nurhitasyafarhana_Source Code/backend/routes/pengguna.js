const router = require("express").Router();
const auth = require("../middleware/autentikasi");
const { db } = require("../config/firebase");

router.post("/", auth, async (req, res) => {
  try {
    const { nama_lengkap, peran } = req.body;

    const email = req.user.email; // 🔥 DARI FIREBASE AUTH

    if (!email) {
      return res.status(400).json({
        status: "gagal",
        pesan: "Email tidak ditemukan dari token",
      });
    }

    await db.collection("pengguna").doc(req.uid).set({
      nama_lengkap,
      peran,
      email, // 🔥 WAJIB
      dibuat_pada: new Date(),
    });

    res.json({ status: "berhasil" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "gagal" });
  }
});

module.exports = router;
