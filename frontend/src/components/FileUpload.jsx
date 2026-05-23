import React, { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { motion, AnimatePresence } from 'framer-motion'
import { FileText, Upload, CheckCircle, Loader, AlertCircle, X } from 'lucide-react'
import { uploadPDF } from '../api'

const styles = {
  wrap: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    padding: '2rem',
    gap: '2rem',
  },
  header: {
    textAlign: 'center',
  },
  title: {
    fontFamily: 'var(--font-display)',
    fontSize: 'clamp(2rem, 5vw, 3.5rem)',
    fontWeight: 300,
    lineHeight: 1.1,
    letterSpacing: '-0.02em',
    color: 'var(--parchment-50)',
    marginBottom: '0.5rem',
  },
  titleAccent: {
    fontStyle: 'italic',
    color: 'var(--teal-400)',
  },
  subtitle: {
    fontFamily: 'var(--font-body)',
    fontSize: '1rem',
    fontWeight: 300,
    color: 'var(--ink-300)',
    maxWidth: '400px',
    lineHeight: 1.6,
  },
  zone: (isDragActive, hasError) => ({
    width: '100%',
    maxWidth: '520px',
    borderRadius: 'var(--radius-xl)',
    border: `1.5px dashed ${isDragActive ? 'var(--teal-400)' : hasError ? 'var(--danger)' : 'var(--ink-600)'}`,
    background: isDragActive ? 'var(--teal-glow)' : 'var(--ink-900)',
    padding: '3rem 2rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '1rem',
    cursor: 'pointer',
    transition: 'all 0.25s var(--ease-out)',
    outline: 'none',
  }),
  zoneIcon: (isDragActive) => ({
    width: 48,
    height: 48,
    color: isDragActive ? 'var(--teal-400)' : 'var(--ink-400)',
    transition: 'color 0.2s',
  }),
  zoneText: {
    fontSize: '0.95rem',
    color: 'var(--ink-300)',
    textAlign: 'center',
    lineHeight: 1.5,
  },
  zoneHighlight: {
    color: 'var(--teal-400)',
    fontWeight: 500,
  },
  zoneNote: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.72rem',
    color: 'var(--ink-400)',
    letterSpacing: '0.05em',
  },
  progressWrap: {
    width: '100%',
    maxWidth: '520px',
    background: 'var(--ink-900)',
    borderRadius: 'var(--radius-xl)',
    padding: '2rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  progressRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  progressFilename: {
    fontSize: '0.9rem',
    fontFamily: 'var(--font-mono)',
    color: 'var(--parchment-200)',
    flex: 1,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  progressBar: {
    height: 3,
    background: 'var(--ink-700)',
    borderRadius: 99,
    overflow: 'hidden',
  },
  progressFill: (pct) => ({
    height: '100%',
    width: `${pct}%`,
    background: 'linear-gradient(90deg, var(--teal-500), var(--teal-300))',
    borderRadius: 99,
    transition: 'width 0.3s var(--ease-out)',
  }),
  errorText: {
    color: 'var(--danger)',
    fontSize: '0.85rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
}

export default function FileUpload({ onSessionReady }) {
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [filename, setFilename] = useState('')
  const [error, setError] = useState(null)

  const onDrop = useCallback(async (accepted, rejected) => {
    setError(null)
    if (rejected.length > 0) {
      setError('Only PDF files up to 20 MB are accepted.')
      return
    }
    const file = accepted[0]
    if (!file) return

    setFilename(file.name)
    setUploading(true)
    setProgress(0)

    try {
      const result = await uploadPDF(file, setProgress)
      // Small delay so the progress bar visually completes
      await new Promise((r) => setTimeout(r, 400))
      onSessionReady({ sessionId: result.session_id, filename: file.name, pageCount: result.page_count })
    } catch (err) {
      setError(err?.response?.data?.detail || 'Upload failed. Please try again.')
      setUploading(false)
    }
  }, [onSessionReady])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1,
    maxSize: 20 * 1024 * 1024,
    disabled: uploading,
  })

  return (
    <div style={styles.wrap}>
      <div style={styles.header}>
        <h1 style={styles.title}>
          Doc<span style={styles.titleAccent}>Mind</span>
        </h1>
        <p style={styles.subtitle}>
          Upload any PDF — contracts, textbooks, research papers — and have a conversation with it.
        </p>
      </div>

      <AnimatePresence mode="wait">
        {uploading ? (
          <motion.div
            key="progress"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            style={styles.progressWrap}
          >
            <div style={styles.progressRow}>
              <FileText size={18} color="var(--teal-400)" />
              <span style={styles.progressFilename}>{filename}</span>
              {progress < 100 ? (
                <Loader size={16} color="var(--ink-400)" style={{ animation: 'spin 1s linear infinite' }} />
              ) : (
                <CheckCircle size={16} color="var(--teal-400)" />
              )}
            </div>
            <div style={styles.progressBar}>
              <div style={styles.progressFill(progress)} />
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--ink-400)', fontFamily: 'var(--font-mono)' }}>
              {progress < 100 ? `Uploading… ${progress}%` : 'Processing document…'}
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="dropzone"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            {...getRootProps()}
            style={styles.zone(isDragActive, !!error)}
          >
            <input {...getInputProps()} />
            <Upload style={styles.zoneIcon(isDragActive)} />
            <p style={styles.zoneText}>
              {isDragActive ? (
                <span style={styles.zoneHighlight}>Drop your PDF here</span>
              ) : (
                <>
                  <span style={styles.zoneHighlight}>Click to browse</span> or drag &amp; drop your PDF
                </>
              )}
            </p>
            <span style={styles.zoneNote}>PDF · MAX 20 MB</span>
          </motion.div>
        )}
      </AnimatePresence>

      {error && !uploading && (
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={styles.errorText}>
          <AlertCircle size={14} />
          {error}
        </motion.p>
      )}

      {/* Feature pills */}
      <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        {['LangChain RAG', 'ChromaDB', 'GPT-4o mini', 'FastAPI'].map((label) => (
          <span
            key={label}
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.7rem',
              padding: '0.25rem 0.75rem',
              borderRadius: 99,
              border: '1px solid var(--ink-600)',
              color: 'var(--ink-300)',
              letterSpacing: '0.04em',
            }}
          >
            {label}
          </span>
        ))}
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
