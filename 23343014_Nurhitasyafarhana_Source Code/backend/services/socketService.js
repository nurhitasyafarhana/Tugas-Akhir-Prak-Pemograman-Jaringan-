// services/socketService.js
let ioGlobal = null;

function setIo(io) {
  ioGlobal = io;
}

function kirimEvent(event, data) {
  if (!ioGlobal) {
    console.warn("Socket.IO belum siap");
    return;
  }
  ioGlobal.emit(event, data);
}

module.exports = {
  setIo,
  kirimEvent
};
