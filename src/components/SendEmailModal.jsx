import { useEffect, useState } from 'react'
import { Mail, X } from 'lucide-react'

export default function SendEmailModal({ lead, onClose }) {
  const [subject, setSubject] = useState(`Following up, ${lead.name}`)
  const [message, setMessage] = useState(
    `Hi ${lead.name},\n\nThanks for connecting with us. Let me know if you have any questions or would like to schedule a quick call.\n\nBest regards,\nLeadFlow Team`
  )
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape' && !sending) onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [sending, onClose])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSent(false)

    if (!subject.trim() || !message.trim()) {
      setError('Subject and message are required.')
      return
    }

    setSending(true)
    try {
      const response = await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          toEmail: lead.email,
          toName: lead.name,
          subject: subject.trim(),
          message: message.trim(),
        }),
      })

      const contentType = response.headers.get('content-type') || ''
      if (!contentType.includes('application/json')) {
        throw new Error(
          'Email API route (/api/send-email) is not running here. Deploy to Vercel or run "vercel dev" with BREVO_API_KEY configured.'
        )
      }

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || 'Could not send email.')
      }

      setSent(true)
    } catch (err) {
      setError(err.message || 'Failed to send email.')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div className="w-full max-w-lg rounded-lg border border-slate-200 bg-white p-6 shadow-lg">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <Mail className="h-5 w-5 text-blue-600" />
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Send Email</h2>
              <p className="text-xs text-slate-500">
                To: {lead.name} ({lead.email})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        {sent && (
          <div className="mt-4 rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">
            Email sent to {lead.email}.
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="email-subject" className="block text-sm font-medium text-slate-700">
              Subject
            </label>
            <input
              id="email-subject"
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="email-message" className="block text-sm font-medium text-slate-700">
              Message
            </label>
            <textarea
              id="email-message"
              rows={5}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={sending}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {sending ? 'Sending...' : 'Send Email'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
