// middleware/otorisasiAdmin.js
const { db } = require("../config/firebase");

module.exports = async (req, res, next) => {
  try {
    const doc = await db.collection("pengguna").doc(req.uid).get();
    if (!doc.exists || doc.data().peran !== "admin") {
      return res.status(403).json({
        status: "gagal",
        pesan: "Akses hanya untuk admin",
      });
    }
    next();
  } catch (err) {
    res.status(500).json({ status: "gagal", pesan: err.message });
  }
};
