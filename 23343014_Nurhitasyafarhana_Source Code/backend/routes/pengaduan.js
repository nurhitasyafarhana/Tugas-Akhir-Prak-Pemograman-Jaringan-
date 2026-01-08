const router = require("express").Router();
const auth = require("../middleware/autentikasi");
const adminOnly = require("../middleware/otorisasiAdmin");
const c = require("../controllers/pengaduanController");

// Kirim pengaduan (user)
router.post("/", auth, c.kirimPengaduan);

// Daftar pengaduan user
router.get("/", auth, c.daftarPengaduan);

// Detail pengaduan
router.get("/:id", auth, c.detailPengaduan);

// Ubah status pengaduan (ADMIN)
router.patch("/:id/status", auth, adminOnly, c.ubahStatusPengaduan);
// router.patch("/:id/status", auth, c.ubahStatusPengaduan);


module.exports = router;
