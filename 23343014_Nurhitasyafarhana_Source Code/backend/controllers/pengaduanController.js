const { db } = require("../config/firebase");
const { kirimEvent } = require("../services/socketService");
const { kirimEmail } = require("../services/emailService");
const { templateStatusPengaduan } = require("../utils/emailTemplate");

/* ======================================================
   KIRIM PENGADUAN (FOTO ATAU BERITA)
====================================================== */
exports.kirimPengaduan = async (req, res) => {
  try {
    const {
      judul,
      deskripsi,
      kategori,
      lokasi_teks,
      tipe_pendukung,
      url_foto,
      berita
    } = req.body;

    if (!judul || !deskripsi || !kategori || !tipe_pendukung) {
      return res.status(400).json({
        status: "gagal",
        pesan: "Data utama pengaduan tidak lengkap"
      });
    }

    if (tipe_pendukung === "foto" && !url_foto) {
      return res.status(400).json({
        status: "gagal",
        pesan: "Foto bukti wajib diupload"
      });
    }

    if (tipe_pendukung === "berita" && !berita) {
      return res.status(400).json({
        status: "gagal",
        pesan: "Berita pendukung wajib dipilih"
      });
    }

    const dataPengaduan = {
      id_pelapor: req.uid,
      judul,
      deskripsi,
      kategori,
      lokasi_teks: lokasi_teks || "",
      tipe_pendukung,
      status: "dikirim",
      dibuat_pada: new Date(),
      diperbarui_pada: new Date()
    };

    if (tipe_pendukung === "foto") {
      dataPengaduan.url_foto = url_foto;
    }

    if (tipe_pendukung === "berita") {
      dataPengaduan.berita = {
        judul: berita.judul,
        sumber: berita.sumber,
        url: berita.url
      };
    }

    const ref = await db.collection("pengaduan").add(dataPengaduan);

    await db.collection("log_status").add({
      id_pengaduan: ref.id,
      status_lama: null,
      status_baru: "dikirim",
      waktu: new Date()
    });

    return res.json({
      status: "berhasil",
      pesan: "Pengaduan berhasil dikirim",
      data: { id_pengaduan: ref.id }
    });

  } catch (err) {
    console.error("Error kirim pengaduan:", err);
    return res.status(500).json({
      status: "gagal",
      pesan: "Terjadi kesalahan pada server"
    });
  }
};

/* ======================================================
   DAFTAR PENGADUAN USER
====================================================== */
exports.daftarPengaduan = async (req, res) => {
  try {
    const snapshot = await db
      .collection("pengaduan")
      .where("id_pelapor", "==", req.uid)
      .orderBy("dibuat_pada", "desc")
      .get();

    const data = snapshot.docs.map(doc => ({
      id_pengaduan: doc.id,
      ...doc.data()
    }));

    return res.json({ status: "berhasil", data });

  } catch (err) {
    console.error(err);
    return res.status(500).json({
      status: "gagal",
      pesan: "Gagal mengambil data pengaduan"
    });
  }
};

/* ======================================================
   DETAIL PENGADUAN
====================================================== */
exports.detailPengaduan = async (req, res) => {
  try {
    const doc = await db.collection("pengaduan").doc(req.params.id).get();

    if (!doc.exists) {
      return res.status(404).json({
        status: "gagal",
        pesan: "Pengaduan tidak ditemukan"
      });
    }

    return res.json({
      status: "berhasil",
      data: { id_pengaduan: doc.id, ...doc.data() }
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({
      status: "gagal",
      pesan: "Gagal mengambil detail pengaduan"
    });
  }
};

/* ======================================================
   UPDATE STATUS (ADMIN) + EMAIL NOTIFIKASI
====================================================== */
exports.ubahStatusPengaduan = async (req, res) => {
  try {
    const { status_baru } = req.body;

    if (!["dikirim", "diproses", "selesai"].includes(status_baru)) {
      return res.status(400).json({
        status: "gagal",
        pesan: "Status tidak valid"
      });
    }

    const ref = db.collection("pengaduan").doc(req.params.id);
    const doc = await ref.get();

    if (!doc.exists) {
      return res.status(404).json({
        status: "gagal",
        pesan: "Pengaduan tidak ditemukan"
      });
    }

    const data = doc.data();
    const status_lama = data.status;

    await ref.update({
      status: status_baru,
      diperbarui_pada: new Date()
    });

    await db.collection("log_status").add({
      id_pengaduan: req.params.id,
      status_lama,
      status_baru,
      id_admin: req.uid,
      waktu: new Date()
    });

    // ======================
    // 📧 KIRIM EMAIL
    // ======================
    /* ================= EMAIL KE PELAPOR ================= */
    if (["diproses", "selesai"].includes(status_baru)) {
      const userDoc = await db
        .collection("pengguna")
        .doc(data.id_pelapor)
        .get();

      if (userDoc.exists) {
        const user = userDoc.data(); // ✅ INI YANG KURANG

        if (user.email) {
          await kirimEmail({
            ke: user.email,
            subjek: `Status Laporan Anda: ${status_baru.toUpperCase()}`,
            html: templateStatusPengaduan({
              nama: user.nama_lengkap,
              judul: data.judul,
              status: status_baru
            })
          });
        }
      }
    }


    // 🔔 SOCKET
    kirimEvent("status_diperbarui", {
      id_pengaduan: req.params.id,
      status: status_baru
    });


    return res.json({
      status: "berhasil",
      pesan: "Status pengaduan berhasil diperbarui"
    });

  } catch (err) {
    console.error("ERROR UPDATE STATUS:", err);
    return res.status(500).json({
      status: "gagal",
      pesan: "Gagal memperbarui status"
    });
  }
};
