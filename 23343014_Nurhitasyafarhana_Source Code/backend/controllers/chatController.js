const { db } = require("../config/firebase");

exports.getChat = async (req, res) => {
  const snapshot = await db
    .collection("chat")
    .doc(req.params.id)
    .collection("pesan")
    .orderBy("waktu")
    .get();

  const data = snapshot.docs.map(d => d.data());
  res.json({ data });
};
