const nodemailer = require('nodemailer');

const createTransporter = () => {
  return nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE || 'gmail',
    auth: {
      user: process.env.EMAIL_USERNAME,
      pass: process.env.EMAIL_PASSWORD,
    },
  });
};

exports.sendEmail = async ({ to, subject, html, text }) => {
  const transporter = createTransporter();

  const mailOptions = {
    from: `CampusBazaar AI <${process.env.EMAIL_FROM || process.env.EMAIL_USERNAME}>`,
    to,
    subject,
    html,
    text,
  };

  await transporter.sendMail(mailOptions);
};
