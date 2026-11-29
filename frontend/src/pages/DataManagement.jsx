import React, { useEffect, useState, useRef } from 'react'
import { Upload, FileText, CheckCircle, XCircle, AlertCircle, Database, Loader2 } from 'lucide-react'
import { upload as uploadApi } from '../api/client'
import useStore from '../store/useStore'
import { format } from 'date-fns'

const STATUS_ICON = {
  valid: <CheckCircle size={14} className="text-green-400" />,
  warning: <AlertCircle size={14} className="text-yellow-400" />,
  error: <XCircle size={14} className="text-red-400" />,
  pending: <Loader2 size={14} className="text-slate-400 animate-spin" />,
}
const STATUS_COLOR = { valid: 'text-green-400', warning: 'text-yellow-400', error: 'text-red-400', pending: 'text-slate-400' }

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
    const allowed = ['.xlsx', '.xls', '.csv', '.txt']
    const ext = file.name.split('.').pop()?.toLowerCase()
    if (!allowed.includes(`.${ext}`)) {
      setUploadResult({ type: 'error', message: `File type .${ext} is not supported. Allowed: ${allowed.join(', ')}` })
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
      setUploadResult({ type: 'error', message: e.response?.data?.detail || 'Upload failed' })
    }
    setUploading(false)
  }

  const handleDrop = (e) => {
    e.preventDefault(); setDragOver(false)
    handleFiles(e.dataTransfer.files)
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-white">Data Management</h1>
        <p className="text-xs text-slate-400 mt-0.5">Upload, validate, and manage operational datasets — Excel, CSV, TXT, OCR-extracted</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Upload zone */}
        <div className="space-y-4">
          <div
            className={`card border-2 border-dashed transition-all cursor-pointer ${
              dragOver ? 'border-blue-500 bg-blue-900/10' : 'border-ems-border hover:border-slate-500'
            }`}
            onDragOver={e => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileRef.current?.click()}
          >
            <div className="text-center py-8">
              {uploading ? (
                <Loader2 size={32} className="text-blue-400 mx-auto mb-3 animate-spin" />
              ) : (
                <Upload size={32} className="text-slate-500 mx-auto mb-3" />
              )}
              <p className="text-sm font-medium text-slate-300">
                {uploading ? 'Uploading and validating...' : 'Drop file here or click to browse'}
              </p>
              <p className="text-xs text-slate-500 mt-1">Supported: .xlsx, .xls, .csv, .txt</p>
              <p className="text-xs text-slate-600 mt-0.5">Max {50} MB · OCR text files accepted</p>
            </div>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept=".xlsx,.xls,.csv,.txt"
            className="hidden"
            onChange={e => handleFiles(e.target.files)}
          />

          {/* Upload result */}
          {uploadResult && (
            <div className={`card border ${
              uploadResult.type === 'valid' ? 'border-green-800/40 bg-green-950/10' :
              uploadResult.type === 'warning' ? 'border-yellow-800/40 bg-yellow-950/10' :
              'border-red-800/40 bg-red-950/10'
            }`}>
              <div className="flex items-center gap-2 mb-2">
                {STATUS_ICON[uploadResult.type] || STATUS_ICON.error}
                <span className={`text-sm font-semibold ${STATUS_COLOR[uploadResult.type] || 'text-red-400'}`}>
                  {uploadResult.type === 'valid' ? 'Upload Successful' :
                   uploadResult.type === 'warning' ? 'Upload with Warnings' : 'Upload Failed'}
                </span>
              </div>
              {uploadResult.data ? (
                <div className="text-xs text-slate-400 space-y-1">
                  <div>File: <span className="text-slate-200">{uploadResult.data.original_filename}</span></div>
                  <div>Rows imported: <span className="text-slate-200 font-mono">{uploadResult.data.rows_imported}</span></div>
                  {uploadResult.data.data_timestamp && (
                    <div>Data timestamp: <span className="text-slate-200 font-mono">{format(new Date(uploadResult.data.data_timestamp), 'dd MMM yyyy HH:mm')}</span></div>
                  )}
                  {uploadResult.data.validation_notes && (
                    <div className="mt-2 text-slate-500 italic">{uploadResult.data.validation_notes}</div>
                  )}
                </div>
              ) : (
                <p className="text-xs text-slate-400">{uploadResult.message}</p>
              )}
            </div>
          )}

          {/* Instructions */}
          <div className="card">
            <h3 className="text-xs font-semibold text-slate-300 mb-2">Expected Data Format</h3>
            <div className="text-xs text-slate-500 space-y-1 font-mono">
              <div className="text-slate-400 font-bold">Columns (auto-detected):</div>
              <div>• timestamp — date/time of reading</div>
              <div>• asset_id — equipment tag</div>
              <div>• steam_header — HPS/MPS/LPS/T56</div>
              <div>• flow_th — flow in T/h</div>
              <div>• pressure_bar — pressure in bar</div>
              <div>• temperature_c — temperature °C</div>
            </div>
          </div>
        </div>

        {/* Upload history */}
        <div className="lg:col-span-2 card overflow-x-auto">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
              <Database size={14} className="text-blue-400" /> Upload History &amp; Audit Trail
            </h3>
            <button onClick={loadUploads} className="text-xs btn-secondary py-1 px-2">Refresh</button>
          </div>

          {uploads.length === 0 ? (
            <div className="text-center py-10">
              <FileText size={32} className="text-slate-700 mx-auto mb-2" />
              <p className="text-sm text-slate-500">No uploads yet. Upload a file to get started.</p>
            </div>
          ) : (
            <table className="w-full text-xs">
              <thead>
                <tr className="text-slate-500 border-b border-ems-border">
                  <th className="text-left pb-2">File</th>
                  <th className="text-left pb-2">By</th>
                  <th className="text-right pb-2">Size</th>
                  <th className="text-right pb-2">Rows</th>
                  <th className="text-left pb-2">Data TS</th>
                  <th className="text-left pb-2">Uploaded</th>
                  <th className="text-left pb-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {uploads.map(u => (
                  <tr key={u.id} className="border-b border-ems-border/40 hover:bg-ems-muted/20">
                    <td className="py-2 font-mono text-slate-300 max-w-xs truncate" title={u.original_filename}>
                      {u.original_filename}
                    </td>
                    <td className="py-2 text-slate-500">{u.designation}</td>
                    <td className="py-2 text-right font-mono text-slate-400">{u.file_size_kb.toFixed(1)} KB</td>
                    <td className="py-2 text-right font-mono text-slate-300">{u.rows_imported}</td>
                    <td className="py-2 font-mono text-slate-500 text-xs">
                      {u.data_timestamp ? format(new Date(u.data_timestamp), 'dd MMM HH:mm') : '—'}
                    </td>
                    <td className="py-2 font-mono text-slate-500 text-xs">
                      {format(new Date(u.uploaded_at), 'dd MMM HH:mm')}
                    </td>
                    <td className="py-2">
                      <div className="flex items-center gap-1">
                        {STATUS_ICON[u.validation_status]}
                        <span className={`${STATUS_COLOR[u.validation_status]} capitalize`}>{u.validation_status}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}
