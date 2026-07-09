export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const apiKey = process.env.BREVO_API_KEY
  const senderEmail = process.env.BREVO_SENDER_EMAIL
  const senderName = process.env.BREVO_SENDER_NAME || 'LeadFlow CRM'

  if (!apiKey || !senderEmail) {
    return res.status(503).json({
      error:
        'Brevo email service is not configured yet. Set BREVO_API_KEY and BREVO_SENDER_EMAIL in your server environment variables.',
    })
  }

  const { toEmail, toName, subject, message } = req.body || {}

  if (!toEmail || !subject || !message) {
    return res.status(400).json({
      error: 'toEmail, subject, and message are required.',
    })
  }

  try {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        'api-key': apiKey,
      },
      body: JSON.stringify({
        sender: { name: senderName, email: senderEmail },
        to: [{ email: toEmail, name: toName || toEmail }],
        subject: String(subject).trim(),
        textContent: String(message).trim(),
      }),
    })

    const data = await response.json().catch(() => ({}))

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.message || 'Brevo API rejected the email request.',
      })
    }

    return res.status(200).json({ ok: true, messageId: data.messageId || null })
  } catch (err) {
    return res.status(500).json({
      error: err.message || 'Failed to reach Brevo email API.',
    })
  }
}
