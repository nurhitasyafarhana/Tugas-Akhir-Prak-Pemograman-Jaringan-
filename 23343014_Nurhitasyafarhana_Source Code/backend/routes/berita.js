const router = require("express").Router();
const axios = require("axios");

router.get("/cari", async (req, res) => {
  try {
    const q = req.query.q;
    if (!q) return res.status(400).json({ status: "gagal", pesan: "Keyword wajib" });

    const r = await axios.get("https://newsapi.org/v2/everything", {
      params: {
        q,
        language: "id",
        sortBy: "relevancy",
        pageSize: 5,
        apiKey: process.env.NEWS_API_KEY
      }
    });

    const data = r.data.articles.map(a => ({
      judul: a.title,
      sumber: a.source.name,
      url: a.url
    }));

    res.json({ status: "berhasil", data });
  } catch (e) {
    res.status(500).json({ status: "gagal", pesan: e.message });
  }
});

module.exports = router;
