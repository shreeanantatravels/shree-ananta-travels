import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export const sendEmail = async (options: { email: string; subject: string; message: string; html?: string }) => {
  if (!process.env.RESEND_API_KEY || process.env.RESEND_API_KEY === 'your_resend_api_key_here') {
    console.warn('RESEND_API_KEY not configured. Email not sent.');
    return;
  }

  try {
    const data = await resend.emails.send({
      from: 'Shree Ananta Travels <onboarding@resend.dev>',
      to: options.email,
      subject: options.subject,
      text: options.message,
      html: options.html,
    });
    console.log('Message sent successfully:', data);
  } catch (error) {
    console.error('Failed to send email:', error);
  }
};

/**
 * Sends real-time lead notification directly to shreeanantatravels@gmail.com.
 * Uses FormSubmit webhook engine (requires 1-time activation click in inbox),
 * and also sends via Resend as reliable secondary pipeline.
 */
export const sendLeadNotificationEmail = async (lead: any) => {
  const targetEmail = process.env.LEAD_NOTIFICATION_EMAIL || 'shreeanantatravels@gmail.com';
  const cleanPhone = (lead.phone || '').replace(/\D/g, '');
  const waPhone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
  const whatsappUrl = `https://wa.me/${waPhone}?text=${encodeURIComponent(`Hello ${lead.name || ''}, thank you for contacting Shree Ananta Travels! We received your enquiry for ${lead.toLocation || lead.packageName || 'travel package'}. How can we assist you?`)}`;

  const formattedDate = lead.departureDate 
    ? new Date(lead.departureDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    : 'Not Specified';

  // 1. Direct Delivery to shreeanantatravels@gmail.com via FormSubmit engine
  try {
    const payload = {
      _subject: `🚨 New Lead: ${lead.name || 'Traveler'} - ${lead.toLocation || lead.packageName || 'General Package'} (${lead.phone || ''})`,
      _template: 'table',
      _captcha: 'false',
      _replyto: lead.email || undefined,
      '👤 Customer Name': lead.name || 'Not provided',
      '📞 Phone Number': lead.phone || '',
      '💬 Direct WhatsApp Chat': whatsappUrl,
      '✉️ Customer Email': lead.email || 'Not provided',
      '📍 Destination / Package': lead.toLocation || lead.packageName || 'General Tour Package',
      '🛫 From Location': lead.fromLocation || 'Not specified',
      '📅 Departure Date': formattedDate,
      '⏳ Duration': lead.numberOfDays ? `${lead.numberOfDays} Days` : 'Flexible',
      '👥 Guests': `${lead.adults || 1} Adult(s)${lead.children ? `, ${lead.children} Child(ren)` : ''}`,
      '💰 Estimated Budget': lead.budgetRupees ? `₹${lead.budgetRupees}` : 'Not specified',
      '🏨 Hotel Preference': lead.hotelType || (lead.hotelBooked === 'yes' ? 'Already Booked' : 'Standard'),
      '📝 Special Message': lead.specialRequests || 'None',
      '🔗 View in Admin CRM': 'https://www.shreeanantatravels.com/admin/leads'
    };

    const fsRes = await fetch(`https://formsubmit.co/ajax/${targetEmail}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Origin': 'https://www.shreeanantatravels.com',
        'Referer': 'https://www.shreeanantatravels.com/'
      },
      body: JSON.stringify(payload)
    });

    const fsData = await fsRes.json();
    console.log(`[Lead Alert] FormSubmit to ${targetEmail}:`, fsData);
  } catch (fsErr: any) {
    console.error('[Lead Alert] FormSubmit delivery error:', fsErr.message);
  }

  // 2. Also send via Resend to admin email as backup
  if (process.env.RESEND_API_KEY && process.env.RESEND_API_KEY !== 'your_resend_api_key_here') {
    try {
      await resend.emails.send({
        from: 'Shree Ananta Travels <onboarding@resend.dev>',
        to: 'shreeanantatravels.admin@gmail.com',
        reply_to: lead.email || undefined,
        subject: `🚨 New Lead: ${lead.name || 'Traveler'} - ${lead.toLocation || lead.packageName || 'Package'} (${lead.phone || ''})`,
        text: `New Lead Received:\nName: ${lead.name}\nPhone: ${lead.phone}\nDestination: ${lead.toLocation || lead.packageName}\nBudget: ${lead.budgetRupees || 'N/A'}\nMessage: ${lead.specialRequests || 'N/A'}`
      });
    } catch (e: any) {
      // Ignored for secondary delivery
    }
  }
};
