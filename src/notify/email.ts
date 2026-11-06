import { Resend } from 'resend';
import { env } from '../config/env.js';
import type { LeadNotificationPayload } from './telegram.js';

const resend = env.RESEND_API_KEY ? new Resend(env.RESEND_API_KEY) : null;

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]!);
}

export async function sendEmailLeadAlert(lead: LeadNotificationPayload): Promise<boolean> {
  if (!resend || !env.OWNER_EMAIL) return false;

  const name = escapeHtml(lead.name);
  const company = escapeHtml(lead.company || 'N/A');
  const role = escapeHtml(lead.roleOffered || 'General');
  const email = escapeHtml(lead.email || 'N/A');
  const emailHref = encodeURIComponent(lead.email || '');
  const phone = escapeHtml(lead.phone || 'N/A');
  const message = escapeHtml(lead.message);
  const ref = escapeHtml(lead.ref || 'Direct Web');
  const subjectName = lead.name.replace(/[\r\n]/g, ' ').slice(0, 120);

  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">
      <div style="background-color: #0f172a; color: white; padding: 20px;"><h2 style="margin: 0; font-size: 20px;">New Portfolio AI Lead</h2></div>
      <div style="padding: 20px; background-color: #f8fafc;">
        <table style="width: 100%; border-collapse: collapse;">
          <tr><td><strong>Name:</strong></td><td>${name}</td></tr>
          <tr><td><strong>Company:</strong></td><td>${company}</td></tr>
          <tr><td><strong>Role/Inquiry:</strong></td><td>${role}</td></tr>
          <tr><td><strong>Email:</strong></td><td><a href="mailto:${emailHref}">${email}</a></td></tr>
          <tr><td><strong>Phone:</strong></td><td>${phone}</td></tr>
          <tr><td><strong>Message:</strong></td><td>${message}</td></tr>
          <tr><td><strong>Source Ref:</strong></td><td>${ref}</td></tr>
        </table>
      </div>
    </div>`;

  try {
    const result = await Promise.race([
      resend.emails.send({
        from: 'Portfolio AI Agent <onboarding@resend.dev>',
        to: env.OWNER_EMAIL,
        subject: `New Lead: ${subjectName}`,
        html,
      }),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error('Email request timed out')), 5000)),
    ]);
    if (result.error) {
      console.error('[WARN] Resend rejected lead email:', result.error.message);
      return false;
    }
    return Boolean(result.data?.id);
  } catch (err) {
    console.warn('[WARN] Email notification failed:', err instanceof Error ? err.message : 'unknown error');
    return false;
  }
}
