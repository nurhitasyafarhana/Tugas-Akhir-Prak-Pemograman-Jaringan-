// routes/autentikasi.js
const router = require("express").Router();
const auth = require("../middleware/autentikasi");
const { db } = require("../config/firebase");

router.get("/cek", auth, async (req, res) => {
  const doc = await db.collection("pengguna").doc(req.uid).get();
  const peran = doc.exists ? doc.data().peran : "masyarakat";
  res.json({ status: "berhasil", uid: req.uid, peran });
});

module.exports = router;
