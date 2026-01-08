// js/chatbot.js
const socket = io(API_BASE_URL);
const uid = localStorage.getItem("uid"); // dari auth

socket.emit("registrasi_user", { uid });

function kirim() {
  socket.emit("chat_pesan", { pesan: pesan.value });
}

socket.on("chat_balasan", d => {
  chat.textContent += "\nBot: " + d.balasan;
});
