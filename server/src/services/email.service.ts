import { keys } from "../config/keys.js";
import { logger } from "../config/logger.js";

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

type Mail = { from: { name: string; email: string }; subject: string; html: string };

// Sends an email to your inbox through Brevo's REST API.
// Reply-to is the visitor, so you can answer straight from your email app.
async function sendToInbox({ from, subject, html }: Mail) {
  if (!keys.brevo.apiKey || !keys.brevo.inbox || !keys.brevo.sender) {
    logger.warn("Brevo not configured; saved but not emailed");
    return false;
  }

  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": keys.brevo.apiKey, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      sender: { email: keys.brevo.sender, name: keys.brevo.senderName },
      to: [{ email: keys.brevo.inbox }],
      replyTo: from,
      subject,
      htmlContent: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#0A2A1F">${html}</div>`,
    }),
  });

  if (!res.ok) {
    logger.error({ status: res.status, body: await res.text() }, "Brevo send failed");
    return false;
  }
  return true;
}

const quote = (s: string) => `<p style="white-space:pre-line;padding:16px;background:#F3F7F4;border-radius:8px">${escape(s)}</p>`;

export const sendContactEmail = (msg: { name: string; email: string; message: string }) =>
  sendToInbox({
    from: { name: msg.name, email: msg.email },
    subject: `New message from ${msg.name} via your portfolio`,
    html: `
      <p><strong>${escape(msg.name)}</strong> (${escape(msg.email)}) wrote:</p>
      ${quote(msg.message)}
      <p style="color:#5F8574;font-size:13px">Reply to this email to answer them directly.</p>`,
  });

export const sendReviewEmail = (r: { name: string; email: string; rating: number; message: string }) =>
  sendToInbox({
    from: { name: r.name, email: r.email },
    subject: `New review from ${r.name} is waiting for approval`,
    html: `
      <p><strong>${escape(r.name)}</strong> (${escape(r.email)}) left a ${r.rating}/5 review:</p>
      ${quote(r.message)}
      <p><a href="${escape(keys.clientUrl)}/admin">Approve or delete it</a></p>`,
  });
