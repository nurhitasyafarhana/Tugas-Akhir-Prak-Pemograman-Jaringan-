const router = require("express").Router();
const auth = require("../middleware/autentikasi");
const c = require("../controllers/tanggapanController");

router.post("/", auth, c.kirimTanggapan);

module.exports = router;
