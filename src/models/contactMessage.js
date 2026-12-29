import emailjs from '@emailjs/browser';

// Public EmailJS IDs (safe in the client). Env overrides when set at build time (e.g. Render).
// Production broke when VITE_* vars were missing from the host build — defaults keep mail working.
const EMAILJS_PUBLIC_KEY =
  import.meta.env.VITE_EMAILJS_PUBLIC_KEY || 'LhJ13t4vZppKNjVWS';
const EMAILJS_SERVICE_ID =
  import.meta.env.VITE_EMAILJS_SERVICE_ID || 'service_u9ces18';
const EMAILJS_TEMPLATE_ID =
  import.meta.env.VITE_EMAILJS_TEMPLATE_ID || 'template_nzzy4vt';
// Auto-Reply is sent by EmailJS when linked on Contact Us (dashboard Auto-Reply tab).
// Do NOT also call emailjs.send for template_2441ggp — that stacked with the link and caused 4 emails.

export const emptyMessage = {
  firstName: '',
  lastName: '',
  email: '',
  message: '',
  permission: false,
};

/** Sends one contact message. Rejects if EmailJS is not configured or the send fails. */
export async function sendContactMessage({ firstName, lastName, email, message }) {
  if (!EMAILJS_PUBLIC_KEY || !EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID) {
    throw new Error('EmailJS is not configured');
  }

  // Required EmailJS vars: name, email, message, title, time, reply_to (see specs/009 data-model)
  const fullName = `${firstName} ${lastName}`.trim();
  const templateParams = {
    name: fullName,
    title: `Portfolio message from ${fullName}`,
    email,
    message,
    reply_to: email,
    time: new Date().toLocaleString(),
    // Optional aliases — templates must not depend on these alone
    from_name: fullName,
    from_email: email,
  };

  // One send only. EmailJS delivers Contact Us + linked Auto-Reply (dashboard).
  await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams, {
    publicKey: EMAILJS_PUBLIC_KEY,
  });
}
