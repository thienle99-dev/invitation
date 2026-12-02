import { neon } from '@neondatabase/serverless';

const allowedReplies = new Set([
  'Chắc chắn mình sẽ đến!',
  'Tiếc quá, mình không tham dự được',
]);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!process.env.DATABASE_URL) {
    return res.status(500).json({ error: 'Database is not configured' });
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const guestName = typeof body.guestName === 'string' ? body.guestName.trim() : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const reply = typeof body.reply === 'string' ? body.reply : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  const phoneDigits = phone.replace(/\D/g, '');
  const invalidPhone = phone && (
    !/^[+()\d\s.-]{8,20}$/.test(phone) ||
    phoneDigits.length < 8 ||
    phoneDigits.length > 15
  );

  if (
    !guestName ||
    guestName.length > 120 ||
    invalidPhone ||
    !allowedReplies.has(reply) ||
    message.length > 1000
  ) {
    return res.status(400).json({ error: 'Invalid RSVP details' });
  }

  try {
    const sql = neon(process.env.DATABASE_URL);
    await sql`
      INSERT INTO rsvps (guest_name, phone, reply, message)
      VALUES (${guestName}, ${phone || null}, ${reply}, ${message || null})
    `;
    return res.status(201).json({ ok: true });
  } catch (error) {
    console.error('Failed to save RSVP to Neon:', error);
    return res.status(500).json({ error: 'Could not save RSVP' });
  }
}
