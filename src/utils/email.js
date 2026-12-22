import emailjs from "@emailjs/browser";
import { SITE_URL } from "../config";

// The free EmailJS plan allows 2 templates, so both are generic and the
// site writes the text:
// 1. NEXT_PUBLIC_EMAILJS_TEMPLATE_ID: the email to Claudia (contact messages and
//    orders). Uses {{subject}} and {{message}}; Reply-To is {{email}}.
// 2. NEXT_PUBLIC_EMAILJS_REPLY_TEMPLATE_ID: the email to the visitor (order
//    confirmation, or "thanks for your message"). Sent to {{email}}, uses
//    {{reply_subject}} and {{reply_message}}.
// {{name}}, {{email}} and any extra fields are sent too.
// The site sends the second email itself: EmailJS's own Auto-Reply sent it
// with an empty body, so it must stay switched off in the first template.

// The site address is written as plain text (mail apps turn it into a
// link). Never put a *.vercel.app address here: free addresses like that are
// often used for phishing, and a link to one sent the reply to spam at Yahoo.
const SIGNATURE = [
  "",
  "Warm wishes,",
  "Claudia",
  "Art by Claudia",
  SITE_URL.replace(/^https?:\/\//, ""),
];

const SERVICE_ID = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
const PUBLIC_KEY = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;

// Resolves once the email to Claudia is sent. The visitor's confirmation is
// sent after it; if only that one fails, the message still reached Claudia,
// so the visitor sees "sent" and the error is only logged.
export async function sendEmail({
  name,
  email,
  subject,
  message,
  replySubject,
  replyLines,
  ...extra
}) {
  const params = {
    name,
    email,
    subject,
    message,
    reply_subject: replySubject,
    reply_message: [`Hi ${name},`, "", ...replyLines, ...SIGNATURE].join("\n"),
    ...extra,
  };

  await emailjs.send(
    SERVICE_ID,
    process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID,
    params,
    PUBLIC_KEY,
  );

  try {
    await emailjs.send(
      SERVICE_ID,
      process.env.NEXT_PUBLIC_EMAILJS_REPLY_TEMPLATE_ID,
      params,
      PUBLIC_KEY,
    );
  } catch (error) {
    console.error("Confirmation email failed:", error?.text ?? error);
  }
}
