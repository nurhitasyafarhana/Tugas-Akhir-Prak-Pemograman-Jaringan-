const admin = require("firebase-admin");

module.exports = async (req, res, next) => {
  try {
    const header = req.headers.authorization || "";
    const token = header.replace("Bearer ", "");

    if (!token) {
      return res.status(401).json({ status: "gagal", pesan: "Token tidak ada" });
    }

    const decoded = await admin.auth().verifyIdToken(token);

    req.uid = decoded.uid;
    req.user = decoded; // 🔥 INI PENTING (EMAIL ADA DI SINI)

    next();
  } catch (err) {
    return res.status(401).json({ status: "gagal", pesan: "Token tidak valid" });
  }
};
