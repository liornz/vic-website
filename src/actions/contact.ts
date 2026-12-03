'use server';

import { Resend } from 'resend';
import { z } from 'zod';

const TO = 'vicalaluf@gmail.com';
// victoralaluf.com must be a verified domain in Resend (DNS records in Vercel).
// No mailbox behind it: replies go to replyTo (the visitor).
const FROM = 'Victor Alaluf Art website <noreply@victoralaluf.com>';

const schema = z.object({
  email: z.email().max(254),
  name: z.string().trim().min(3).max(100),
  message: z.string().trim().min(5).max(5000),
});

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export type ContactResult = { error?: 'invalid' | 'failed' };

// Bot traps: humans never fill the hidden `website` field and take more than a few seconds.
const MIN_FILL_MS = 3000;
const looksLikeBot = (formData: FormData) => {
  if (formData.get('website')) return true;
  const startedAt = Number(formData.get('startedAt'));
  return !startedAt || Date.now() - startedAt < MIN_FILL_MS;
};

export const contact = async (formData: FormData): Promise<ContactResult> => {
  const parsed = schema.safeParse({
    email: formData.get('email'),
    name: formData.get('name'),
    message: formData.get('message'),
  });
  if (!parsed.success) return { error: 'invalid' };
  // Pretend success so bots don't learn to adapt.
  if (looksLikeBot(formData)) return {};
  const { email, name, message } = parsed.data;

  try {
    // Created per call: the constructor throws when RESEND_API_KEY is unset (e.g. local builds).
    const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
      to: TO,
      from: FROM,
      replyTo: email,
      subject: `Victor Alaluf Art - Contact Form - ${name.replace(/\s+/g, ' ')}`,
      text: `New message from ${name} - ${email}\n\n${message}`,
      html: `<h2>New message from ${escapeHtml(name)} - ${escapeHtml(email)}</h2><hr><p>${escapeHtml(message).replace(/\n/g, '<br>')}</p>`,
    });
    if (error) throw error;
  } catch (error) {
    console.error('contact form: Resend send failed', error);
    return { error: 'failed' };
  }
  return {};
};
