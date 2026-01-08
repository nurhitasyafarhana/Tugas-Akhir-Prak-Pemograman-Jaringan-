const router = require("express").Router();
const auth = require("../middleware/autentikasi");
const adminOnly = require("../middleware/otorisasiAdmin");
const c = require("../controllers/adminController");

router.get("/laporan", auth, adminOnly, c.daftarLaporan);

module.exports = router;
