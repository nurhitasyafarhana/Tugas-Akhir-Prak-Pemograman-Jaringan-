// controllers/tanggapanController.js
exports.kirimTanggapan = async (req, res) => {
  // Admin menulis tanggapan
  // Simpan ke koleksi tanggapan
  // (Opsional) notify via socket/email
  return res.json({ status: "berhasil", pesan: "Tanggapan terkirim" });
};
