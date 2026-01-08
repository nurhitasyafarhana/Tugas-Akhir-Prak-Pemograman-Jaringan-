exports.templateStatusPengaduan = ({ nama, judul, status }) => {
  return `
    <div style="font-family: Arial, sans-serif">
      <h2>Halo ${nama},</h2>
      <p>Status laporan Anda telah diperbarui.</p>

      <table cellpadding="6">
        <tr>
          <td><b>Judul</b></td>
          <td>${judul}</td>
        </tr>
        <tr>
          <td><b>Status</b></td>
          <td><b>${status.toUpperCase()}</b></td>
        </tr>
      </table>

      <p>
        Terima kasih telah menggunakan <b>SIAGA SUMBAR</b>.
      </p>

      <hr>
      <small>Pemerintah Provinsi Sumatera Barat</small>
    </div>
  `;
};
