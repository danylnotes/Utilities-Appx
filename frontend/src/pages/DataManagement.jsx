import React, { useEffect, useState, useRef } from 'react'
import { Upload, FileText, CheckCircle2, XCircle, AlertCircle, Database, Loader2, RefreshCw, CloudUpload } from 'lucide-react'
import { upload as uploadApi } from '../api/client'
import useStore from '../store/useStore'
import { format } from 'date-fns'

const STATUS_ICON = {
  valid:   <CheckCircle2 size={14} className="text-green-500" />,
  warning: <AlertCircle  size={14} className="text-amber-500" />,
  error:   <XCircle      size={14} className="text-red-500" />,
  pending: <Loader2      size={14} className="text-txt-3 animate-spin" />,
}
const STATUS_BADGE = {
  valid:   'bg-green-50 text-green-700 border-green-200',
  warning: 'bg-amber-50 text-amber-700 border-amber-200',
  error:   'bg-red-50 text-red-700 border-red-200',
  pending: 'bg-surface text-txt-3 border-border',
}

export default function DataManagement() {
  const [uploads, setUploads] = useState([])
  const [uploading, setUploading] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const [uploadResult, setUploadResult] = useState(null)
  const fileRef = useRef()
  const { designation } = useStore()

  const loadUploads = () => uploadApi.getAll().then(r => setUploads(r.data)).catch(() => {})
  useEffect(() => { loadUploads() }, [])

  const handleFiles = async (files) => {
    if (!files?.length) return
    const file = files[0]
    const ext = file.name.split('.').pop()?.toLowerCase()
    if (!['xlsx', 'xls', 'csv', 'txt'].includes(ext)) {
      setUploadResult({ type: 'error', message: `File type .${ext} is not supported. Use .xlsx, .xls, .csv, or .txt` })
      return
    }
    const fd = new FormData()
    fd.append('file', file)
    fd.append('designation', designation)
    setUploading(true); setUploadResult(null)
    try {
      const res = await uploadApi.uploadFile(fd)
      setUploadResult({ type: res.data.validation_status, data: res.data })
      loadUploads()
    } catch (e) {
      setUploadResult({ type: 'error', message: e.response?.data?.detail || 'Upload failed. Please try again.' })
    }
    setUploading(false)
  }

  return (
    <div className="space-y-5 max-w-7xl">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-xs text-txt-3 mb-0.5">Upload, validate, and audit datasets</div>
          <h1 className="text-2xl font-bold text-txt">Data Management</h1>
        </div>
        <button onClick={loadUploads} className="btn-ghost flex items-center gap-1.5 h-8 px-3 text-xs">
          <RefreshCw size={12} /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Upload zone */}
        <div className="space-y-4">
          <div
            className={`card border-2 border-dashed transition-all cursor-pointer ${
              dragOver ? 'border-accent bg-accent-light' : 'border-border hover:border-border-strong hover:bg-surface/50'
            }`}
            onDragOver={e => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={e => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files) }}
            onClick={() => fileRef.current?.click()}
          >
            <div className="text-center py-8">
              {uploading ? (
                <>
                  <div className="w-12 h-12 rounded-full border-2 border-accent/20 border-t-accent animate-spin mx-auto mb-3" />
                  <div className="text-sm font-medium text-txt">Uploading and validating…</div>
                </>
              ) : (
                <>
                  <div className="w-12 h-12 rounded-2xl bg-surface border border-border flex items-center justify-center mx-auto mb-3">
                    <CloudUpload size={22} className={dragOver ? 'text-accent' : 'text-txt-3'} />
                  </div>
                  <div className="text-sm font-semibold text-txt mb-1">Drop file here or click to browse</div>
                  <div className="text-xs text-txt-3">.xlsx · .xls · .csv · .txt · Max 50 MB</div>
                </>
              )}
            </div>
          </div>
          <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv,.txt" className="hidden" onChange={e => handleFiles(e.target.files)} />

          {/* Result */}
          {uploadResult && (
            <div className={`card border ${uploadResult.type === 'valid' ? 'border-green-200 bg-green-50' : uploadResult.type === 'warning' ? 'border-amber-200 bg-amber-50' : 'border-red-200 bg-red-50'}`}>
              <div className="flex items-center gap-2 mb-2">
                {STATUS_ICON[uploadResult.type] || STATUS_ICON.error}
                <span className={`text-sm font-semibold ${uploadResult.type === 'valid' ? 'text-green-700' : uploadResult.type === 'warning' ? 'text-amber-700' : 'text-red-700'}`}>
                  {uploadResult.type === 'valid' ? 'Upload Successful' : uploadResult.type === 'warning' ? 'Uploaded with Warnings' : 'Upload Failed'}
                </span>
              </div>
              {uploadResult.data ? (
                <div className="text-xs text-txt-2 space-y-1.5">
                  <div className="flex justify-between"><span className="text-txt-3">File</span><span className="font-medium font-mono truncate max-w-[140px]">{uploadResult.data.original_filename}</span></div>
                  <div className="flex justify-between"><span className="text-txt-3">Rows imported</span><span className="font-semibold">{uploadResult.data.rows_imported}</span></div>
                  {uploadResult.data.data_timestamp && (
                    <div className="flex justify-between"><span className="text-txt-3">Data timestamp</span><span className="font-mono">{format(new Date(uploadResult.data.data_timestamp), 'dd MMM yyyy HH:mm')}</span></div>
                  )}
                  {uploadResult.data.validation_notes && <div className="text-txt-3 mt-2 italic">{uploadResult.data.validation_notes}</div>}
                </div>
              ) : (
                <p className="text-xs text-txt-2">{uploadResult.message}</p>
              )}
            </div>
          )}

          {/* Format guide */}
          <div className="card">
            <div className="text-xs font-semibold text-txt mb-3">Expected Columns</div>
            <div className="space-y-2">
              {[
                { col: 'timestamp', desc: 'Date/time of reading' },
                { col: 'asset_id',  desc: 'Equipment tag' },
                { col: 'steam_header', desc: 'HPS · MPS · LPS · T56' },
                { col: 'flow_th',   desc: 'Steam flow in T/h' },
                { col: 'pressure_bar', desc: 'Pressure in bar' },
                { col: 'temperature_c', desc: 'Temperature in °C' },
              ].map(r => (
                <div key={r.col} className="flex items-center gap-3">
                  <code className="text-xs bg-surface border border-border px-2 py-0.5 rounded font-mono text-accent">{r.col}</code>
                  <span className="text-xs text-txt-3">{r.desc}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 text-xs text-txt-3">Columns are auto-detected — exact name match not required.</div>
          </div>
        </div>

        {/* Audit trail */}
        <div className="lg:col-span-2 card overflow-hidden p-0">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <div>
              <div className="text-xs text-txt-3 mb-0.5">Complete history</div>
              <div className="text-sm font-semibold text-txt">Upload Audit Trail</div>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-txt-3">
              <Database size={12} />
              {uploads.length} record{uploads.length !== 1 ? 's' : ''}
            </div>
          </div>

          {uploads.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-14 h-14 rounded-2xl bg-surface border border-border flex items-center justify-center mb-3">
                <FileText size={24} className="text-txt-3" />
              </div>
              <div className="font-semibold text-txt">No uploads yet</div>
              <div className="text-sm text-txt-3 mt-1">Upload a file to begin tracking data ingestion.</div>
            </div>
          ) : (
            <div className="overflow-auto max-h-[480px]">
              <table className="w-full text-xs">
                <thead className="sticky top-0 bg-card border-b border-border">
                  <tr className="text-txt-3">
                    <th className="text-left px-5 py-2.5 font-medium">File</th>
                    <th className="text-left px-5 py-2.5 font-medium">By</th>
                    <th className="text-right px-5 py-2.5 font-medium">Rows</th>
                    <th className="text-left px-5 py-2.5 font-medium">Uploaded</th>
                    <th className="text-left px-5 py-2.5 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {uploads.map(u => (
                    <tr key={u.id} className="hover:bg-surface transition-colors">
                      <td className="px-5 py-3 font-mono font-semibold text-txt max-w-[200px] truncate" title={u.original_filename}>
                        {u.original_filename}
                      </td>
                      <td className="px-5 py-3 text-txt-2">{u.designation}</td>
                      <td className="px-5 py-3 text-right font-mono font-semibold text-txt">{u.rows_imported}</td>
                      <td className="px-5 py-3 text-txt-3 font-mono">{format(new Date(u.uploaded_at), 'dd MMM HH:mm')}</td>
                      <td className="px-5 py-3">
                        <span className={`inline-flex items-center gap-1.5 text-[10px] px-2 py-0.5 rounded-full border font-semibold capitalize ${STATUS_BADGE[u.validation_status] || STATUS_BADGE.pending}`}>
                          {STATUS_ICON[u.validation_status]}
                          {u.validation_status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
