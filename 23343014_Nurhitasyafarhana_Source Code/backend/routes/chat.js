const router = require("express").Router();
const auth = require("../middleware/autentikasi");
const c = require("../controllers/chatController");

router.get("/:id", auth, c.getChat);

module.exports = router;
