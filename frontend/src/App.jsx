import React, { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import FileUpload from './components/FileUpload'
import ChatWindow from './components/ChatWindow'

const pageVariants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } },
  exit:    { opacity: 0, y: -16, transition: { duration: 0.25 } },
}

export default function App() {
  const [session, setSession] = useState(null) // { sessionId, filename, pageCount }

  return (
    <div style={{
      height: '100%',
      background: 'var(--ink-950)',
      display: 'flex',
      flexDirection: 'column',
    }}>
      {/* Top bar */}
      <header style={{
        display: 'flex',
        alignItems: 'center',
        padding: '0.75rem 1.5rem',
        borderBottom: '1px solid var(--ink-800)',
        flexShrink: 0,
      }}>
        <span style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 300,
          fontSize: '1.1rem',
          color: 'var(--parchment-50)',
          letterSpacing: '-0.01em',
        }}>
          Doc<span style={{ fontStyle: 'italic', color: 'var(--teal-400)' }}>Mind</span>
        </span>
        <span style={{
          marginLeft: '0.6rem',
          fontFamily: 'var(--font-mono)',
          fontSize: '0.65rem',
          color: 'var(--ink-400)',
          border: '1px solid var(--ink-700)',
          padding: '0.15rem 0.45rem',
          borderRadius: 99,
          letterSpacing: '0.06em',
        }}>
          v0.1 · day 1
        </span>

        <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.4rem' }}>
          {['RAG', 'LangChain', 'ChromaDB'].map((tag) => (
            <span key={tag} style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.65rem',
              color: 'var(--ink-400)',
              border: '1px solid var(--ink-800)',
              padding: '0.15rem 0.45rem',
              borderRadius: 99,
            }}>
              {tag}
            </span>
          ))}
        </div>
      </header>

      {/* Main content */}
      <main style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
        <AnimatePresence mode="wait">
          {session ? (
            <motion.div
              key="chat"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              style={{ height: '100%', maxWidth: 800, margin: '0 auto' }}
            >
              <ChatWindow session={session} onReset={() => setSession(null)} />
            </motion.div>
          ) : (
            <motion.div
              key="upload"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              style={{ height: '100%' }}
            >
              <FileUpload onSessionReady={setSession} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  )
}
