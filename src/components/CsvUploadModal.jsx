import { useEffect, useState } from 'react'
import { Upload, X } from 'lucide-react'
import { parseLeadsCsv } from '../lib/csvParser'
import StatusBadge from './StatusBadge'

export default function CsvUploadModal({ onImport, onClose }) {
  const [fileName, setFileName] = useState('')
  const [validLeads, setValidLeads] = useState([])
  const [invalidRows, setInvalidRows] = useState([])
  const [parseError, setParseError] = useState('')
  const [importing, setImporting] = useState(false)
  const [importError, setImportError] = useState('')

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape' && !importing) onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [importing, onClose])

  function handleFileChange(e) {
    const file = e.target.files?.[0]
    if (!file) return

    setFileName(file.name)
    setParseError('')
    setImportError('')

    const reader = new FileReader()
    reader.onload = (event) => {
      const text = String(event.target?.result || '')
      const result = parseLeadsCsv(text)
      setValidLeads(result.validLeads)
      setInvalidRows(result.invalidRows)
      setParseError(result.error)
    }
    reader.onerror = () => {
      setParseError('Could not read the selected file.')
    }
    reader.readAsText(file)
  }

  async function handleImport() {
    if (validLeads.length === 0) return
    setImporting(true)
    setImportError('')
    try {
      await onImport(validLeads)
      onClose()
    } catch (err) {
      setImportError(err.message || 'Failed to import leads.')
    } finally {
      setImporting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div className="w-full max-w-2xl rounded-lg border border-slate-200 bg-white p-6 shadow-lg">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Import Leads from CSV</h2>
            <p className="mt-1 text-sm text-slate-600">
              Upload a <code className="font-mono text-xs">.csv</code> file with columns:{' '}
              <span className="font-medium">name, email, phone, company, status, notes</span>.
            </p>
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

        <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center hover:border-blue-500 hover:bg-slate-100">
          <Upload className="h-6 w-6 text-slate-400" />
          <span className="mt-2 text-sm font-medium text-slate-700">
            {fileName ? fileName : 'Choose a .csv file'}
          </span>
          <span className="mt-0.5 text-xs text-slate-500">
            Required columns: name, email
          </span>
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>

        {parseError && (
          <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {parseError}
          </div>
        )}

        {importError && (
          <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {importError}
          </div>
        )}

        {validLeads.length > 0 && (
          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-600">
              <span>
                Ready to import: <strong>{validLeads.length}</strong> valid{' '}
                {validLeads.length === 1 ? 'lead' : 'leads'}
              </span>
              {invalidRows.length > 0 && (
                <span className="text-amber-700">
                  {invalidRows.length} invalid {invalidRows.length === 1 ? 'row' : 'rows'} skipped
                </span>
              )}
            </div>

            <div className="max-h-56 overflow-y-auto rounded-md border border-slate-200">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="sticky top-0 border-b border-slate-200 bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-3 py-2 font-semibold">Name</th>
                    <th className="px-3 py-2 font-semibold">Email</th>
                    <th className="px-3 py-2 font-semibold">Company</th>
                    <th className="px-3 py-2 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {validLeads.slice(0, 10).map((lead, idx) => (
                    <tr key={`${lead.email}-${idx}`}>
                      <td className="px-3 py-2 font-medium text-slate-900">{lead.name}</td>
                      <td className="px-3 py-2 text-slate-600">{lead.email}</td>
                      <td className="px-3 py-2 text-slate-600">{lead.company || '—'}</td>
                      <td className="px-3 py-2">
                        <StatusBadge status={lead.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {validLeads.length > 10 && (
                <p className="border-t border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-500">
                  Showing first 10 of {validLeads.length} rows.
                </p>
              )}
            </div>
          </div>
        )}

        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={importing || validLeads.length === 0}
            onClick={handleImport}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {importing ? 'Importing...' : `Import ${validLeads.length || ''} Leads`}
          </button>
        </div>
      </div>
    </div>
  )
}
