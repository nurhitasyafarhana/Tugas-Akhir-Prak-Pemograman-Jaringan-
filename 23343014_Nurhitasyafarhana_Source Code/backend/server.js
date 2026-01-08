require("dotenv").config();
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");
const cors = require("cors");

const app = express();
const server = http.createServer(app);

/* ===============================
   CORS (WAJIB DI ATAS)
================================ */
const allowedOrigins = [
  "http://localhost:3000",
  "https://siaga-frontend-one.vercel.app",
];

app.use(cors({
  origin: function (origin, cb) {
    if (!origin) return cb(null, true); // allow Postman / server-to-server
    if (allowedOrigins.includes(origin)) return cb(null, true);
    return cb(new Error("CORS blocked: " + origin));
  },
  credentials: true,
  allowedHeaders: ["Content-Type", "Authorization"],
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]
}));
app.options("*", cors());



/* ===============================
   BODY PARSER
================================ */
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// ================= SERVE FRONTEND =================
app.use(express.static(path.join(__dirname, "../frontend")));

/* ===============================
   SOCKET.IO (INI YANG KAMU LEWATKAN)
================================ */
const io = new Server(server, {
  cors: {
    origin: [
      "http://localhost:3000",
      "https://siaga-frontend-one.vercel.app"
    ],
    methods: ["GET", "POST"]
  }
});


/* ===============================
   INJECT IO KE SERVICE
================================ */
const { setIo } = require("./services/socketService");
setIo(io);

/* ===============================
   SOCKET HANDLER
================================ */
require("./socket/socketHandler")(io);

/* ===============================
   HEALTH CHECK
================================ */
app.get("/", (req, res) => {
  res.json({ status: "berhasil", pesan: "SIAGA Backend jalan" });
});

/* ===============================
   STATIC (OPSIONAL)
================================ */
app.use(express.static(path.join(__dirname, "public")));

/* ===============================
   ROUTES
================================ */
app.use("/api/autentikasi", require("./routes/autentikasi"));
app.use("/api/pengaduan", require("./routes/pengaduan"));
app.use("/api/tanggapan", require("./routes/tanggapan"));
app.use("/api/statistik", require("./routes/statistik"));
app.use("/api/berita", require("./routes/berita"));
app.use("/api/admin", require("./routes/admin"));
app.use("/api/upload", require("./routes/upload"));
app.use("/api/pengguna", require("./routes/pengguna"));
app.use("/api/publik", require("./routes/publik"));
app.use("/api/chat", require("./routes/chat"));

/* ===============================
   START SERVER
================================ */
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🚀 Server SIAGA berjalan di port ${PORT}`);
});
