import emailjs from "@emailjs/browser";

// The free EmailJS plan allows 2 templates, so both are generic and the
// site writes the text:
// 1. VITE_EMAILJS_TEMPLATE_ID: the email to Claudia (contact messages and
//    orders). Uses {{subject}} and {{message}}; Reply-To is {{email}}.
// 2. Its Auto-Reply template: the email to the visitor (order
//    confirmation, or "thanks for your message"). Sent to {{email}}, uses
//    {{reply_subject}} and {{reply_message}}.
// {{name}}, {{email}} and any extra fields are sent too.

// No link to the site: free *.vercel.app addresses are often used for
// phishing, so a link to one sends the reply to spam (seen with Yahoo)
const SIGNATURE = ["", "Warm wishes,", "Claudia", "Art by Claudia"];

export function sendEmail({
  name,
  email,
  subject,
  message,
  replySubject,
  replyLines,
  ...extra
}) {
  return emailjs.send(
    import.meta.env.VITE_EMAILJS_SERVICE_ID,
    import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
    {
      name,
      email,
      subject,
      message,
      reply_subject: replySubject,
      reply_message: [`Hi ${name},`, "", ...replyLines, ...SIGNATURE].join(
        "\n",
      ),
      ...extra,
    },
    import.meta.env.VITE_EMAILJS_PUBLIC_KEY,
  );
}
