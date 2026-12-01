'use server';

import { z } from 'zod';
const sgMail = require('@sendgrid/mail');
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const TO = 'vicalaluf@gmail.com';
// victoralaluf.com must be authenticated in SendGrid (Sender Authentication → domain,
// CNAMEs in Vercel DNS), or Gmail rejects the mail. No mailbox: replies go to replyTo.
const FROM = { email: 'noreply@victoralaluf.com', name: 'Victor Alaluf Art website' };

const schema = z.object({
  email: z.email().max(254),
  name: z.string().trim().min(3).max(100),
  message: z.string().trim().min(5).max(5000),
});

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export type ContactResult = { error?: 'invalid' | 'failed' };

export const contact = async (formData: FormData): Promise<ContactResult> => {
  const parsed = schema.safeParse({
    email: formData.get('email'),
    name: formData.get('name'),
    message: formData.get('message'),
  });
  if (!parsed.success) return { error: 'invalid' };
  const { email, name, message } = parsed.data;

  try {
    await sgMail.send({
      to: TO,
      from: FROM,
      replyTo: email,
      subject: `Victor Alaluf Art - Contact Form - ${name.replace(/\s+/g, ' ')}`,
      text: `New message from ${name} - ${email}\n\n${message}`,
      html: `<h2>New message from ${escapeHtml(name)} - ${escapeHtml(email)}</h2><hr><p>${escapeHtml(message).replace(/\n/g, '<br>')}</p>`,
    });
  } catch (error) {
    console.error('contact form: SendGrid send failed', error);
    return { error: 'failed' };
  }
  return {};
};
