import { supabase } from '../lib/supabase.js';
import { NotificationDispatcher } from '../notify/dispatcher.js';

import { CaptureLeadInput, CaptureLeadSchema } from './schemas.js';

export async function executeCaptureLead(args: unknown): Promise<string> {
  const parseResult = CaptureLeadSchema.safeParse(args);

  if (!parseResult.success) {
    console.warn('[WARN] capture_lead schema validation failed:', parseResult.error);
    return "I couldn't process your contact details completely. Could you please provide your name and an email or phone number?";
  }

  const lead = parseResult.data;

  try {
    const { error } = await supabase.from('leads').insert([
      {
        name: lead.name,
        email: lead.email || null,
        phone: lead.phone || null,
        company: lead.company || null,
        role_offered: lead.roleOffered || null,
        message: lead.message,
        ref: lead.ref || 'chat-widget',
        status: 'new',
      },
    ]);

    if (error) {
      console.error('[ERROR] Supabase lead insertion error:', error.message);
      return "I couldn't save your contact details just now. Please email Anthic directly at anthickumarsingh2@gmail.com.";
    } else {
      console.log('[INFO] Lead recorded in Supabase.');
    }
  } catch (dbErr) {
    console.error('[ERROR] Database exception in executeCaptureLead:', dbErr instanceof Error ? dbErr.message : 'unknown error');
    return "I couldn't save your contact details just now. Please email Anthic directly at anthickumarsingh2@gmail.com.";
  }

  const sent = await NotificationDispatcher.dispatchLeadNotification(lead);
  const successfulChannels = Object.entries(sent).filter(([, ok]) => ok).map(([name]) => name);
  if (successfulChannels.length > 0) {
    return `Thank you, ${lead.name}. Your contact details have been saved, and Anthic was notified via ${successfulChannels.join(', ')}. He will follow up as soon as possible.`;
  }
  return `Thank you, ${lead.name}. Your contact details have been saved, but the notification could not be delivered right now. Please email Anthic directly at anthickumarsingh2@gmail.com if you need a quicker reply.`;
}
