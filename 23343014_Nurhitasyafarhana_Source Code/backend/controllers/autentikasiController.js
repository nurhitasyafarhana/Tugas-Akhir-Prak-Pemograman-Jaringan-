// controllers/autentikasiController.js
exports.masuk = async (req, res) => {
  // 1. Token diverifikasi oleh middleware
  // 2. Ambil profil pengguna dari Firestore
  // 3. Kembalikan peran (masyarakat/admin)
  return res.json({
    status: "berhasil",
    pesan: "Autentikasi berhasil",
    data: { id_pengguna: req.uid, peran: "masyarakat" }
  });
};
