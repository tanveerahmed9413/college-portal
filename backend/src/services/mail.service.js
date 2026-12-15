import { env } from '../config/env.js';

// Sends an email. Without SMTP settings it just prints the mail in the terminal (development).
export const sendMail = async (to, subject, text) => {
  if (!env.smtp.user) {
    console.log(`\n[MAIL to ${to}] ${subject}\n${text}\n`);
    return;
  }
  const { default: nodemailer } = await import('nodemailer');
  const transporter = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    auth: { user: env.smtp.user, pass: env.smtp.pass },
  });
  await transporter.sendMail({ from: env.smtp.from, to, subject, text });
};
