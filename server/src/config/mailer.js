import nodemailer from 'nodemailer';
import { env } from './env.js';

let transporter = null;

export function getTransporter() {
  if (transporter) return transporter;

  if (env.smtp.host && env.smtp.user && env.smtp.pass) {
    transporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      auth: {
        user: env.smtp.user,
        pass: env.smtp.pass,
      },
    });
    console.log(`[Mail] SMTP transporter configured (${env.smtp.host}:${env.smtp.port})`);
  } else {
    transporter = {
      async sendMail(options) {
        console.log('[Mail:DEV-FALLBACK]', JSON.stringify({
          to: options.to,
          subject: options.subject,
          preview: options.text?.slice(0, 180) || '(html)',
        }));
        return { messageId: `dev-${Date.now()}`, devMode: true };
      },
    };
    console.log('[Mail] SMTP not configured — using dev console fallback.');
  }

  return transporter;
}
