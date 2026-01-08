const router = require("express").Router();
const auth = require("../middleware/autentikasi");
const adminOnly = require("../middleware/otorisasiAdmin");
const c = require("../controllers/statistikController");

router.get("/", auth, adminOnly, c.getStatistik);

module.exports = router;
