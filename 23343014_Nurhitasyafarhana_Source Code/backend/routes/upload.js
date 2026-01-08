const router = require("express").Router();
const crypto = require("crypto");

// OPTIONAL: auth middleware
// const auth = require("../middleware/auth");

router.get("/tanda-tangan", /* auth, */ (req, res) => {
  try {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
      return res.status(500).json({
        status: "gagal",
        pesan: "ENV Cloudinary belum lengkap"
      });
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const folder = "pengaduan";

    const signature = crypto
      .createHash("sha1")
      .update(`folder=${folder}&timestamp=${timestamp}${apiSecret}`)
      .digest("hex");

    return res.json({
      status: "berhasil",
      cloudName,
      apiKey,
      timestamp,
      signature
    });

  } catch (err) {
    console.error("SIGNATURE ERROR:", err);
    return res.status(500).json({
      status: "gagal",
      pesan: err.message
    });
  }
});

module.exports = router;
