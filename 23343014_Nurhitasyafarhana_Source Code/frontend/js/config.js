// config.js
const API_BASE_URL =
  location.hostname === "localhost"
    ? "http://localhost:3000"
    : "https://siaga-backend-production.up.railway.app";

const SOCKET_URL = API_BASE_URL;
