const nodemailer = require('nodemailer');

function mailer() {
  if (!process.env.SMTP_HOST) {
    // Email disabled; let caller skip quietly
    return null;
  }
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: 587,
    secure: false,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });
}

async function createTicket({ from = 'bot@compuentech.com', subject, text }) {
  const tx = mailer();
  if (!tx) return { ok: false, disabled: true };
  await tx.sendMail({
    from,
    to: process.env.SUPPORT_EMAIL_TO,
    subject,
    text
  });
  return { ok: true };
}

module.exports = { createTicket };
