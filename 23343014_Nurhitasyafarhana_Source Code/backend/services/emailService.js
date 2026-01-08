const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_PENGIRIM,
    pass: process.env.EMAIL_PASSWORD
  }
});

exports.kirimEmail = async ({ ke, subjek, html }) => {
  const info = await transporter.sendMail({
    from: `"SIAGA SUMBAR" <${process.env.EMAIL_PENGIRIM}>`,
    to: ke,
    subject: subjek,
    html
  });

  console.log("📧 Email terkirim:", info.messageId);
};
