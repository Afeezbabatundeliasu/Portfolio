import { keys } from "../config/keys.js";
import { logger } from "../config/logger.js";

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

// Sends the contact message to your inbox through Brevo's REST API.
// Reply-to is the visitor, so you can answer straight from your email app.
export async function sendContactEmail(msg: { name: string; email: string; message: string }) {
  if (!keys.brevo.apiKey || !keys.brevo.inbox || !keys.brevo.sender) {
    logger.warn("Brevo not configured; message saved but not emailed");
    return false;
  }

  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": keys.brevo.apiKey, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      sender: { email: keys.brevo.sender, name: keys.brevo.senderName },
      to: [{ email: keys.brevo.inbox }],
      replyTo: { email: msg.email, name: msg.name },
      subject: `New message from ${msg.name} via your portfolio`,
      htmlContent: `
        <div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#0A2A1F">
          <p><strong>${escape(msg.name)}</strong> (${escape(msg.email)}) wrote:</p>
          <p style="white-space:pre-line;padding:16px;background:#F3F7F4;border-radius:8px">${escape(msg.message)}</p>
          <p style="color:#5F8574;font-size:13px">Reply to this email to answer them directly.</p>
        </div>`,
    }),
  });

  if (!res.ok) {
    logger.error({ status: res.status, body: await res.text() }, "Brevo send failed");
    return false;
  }
  return true;
}
