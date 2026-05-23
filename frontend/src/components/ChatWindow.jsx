import React, { useRef, useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, FileText, Trash2, Loader2 } from 'lucide-react'
import { useChat } from '../hooks/useChat'
import MessageBubble from './MessageBubble'

const SUGGESTED_QUESTIONS = [
  'Summarize the key points of this document',
  'What are the main conclusions?',
  'List any important dates or numbers mentioned',
  'What is the overall purpose of this document?',
]

export default function ChatWindow({ session, onReset }) {
  const { messages, loading, ask, clearMessages } = useChat(session.sessionId)
  const [input, setInput] = useState('')
  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const handleSend = async () => {
    const q = input.trim()
    if (!q || loading) return
    setInput('')
    await ask(q)
    inputRef.current?.focus()
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        padding: '0.9rem 1.25rem',
        borderBottom: '1px solid var(--ink-800)',
        gap: '0.75rem',
        background: 'var(--ink-950)',
        flexShrink: 0,
      }}>
        <div style={{
          width: 32, height: 32, borderRadius: 'var(--radius-sm)',
          background: 'var(--ink-800)', display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <FileText size={16} color="var(--teal-400)" />
        </div>
        <div style={{ flex: 1, overflow: 'hidden' }}>
          <p style={{
            fontSize: '0.85rem', fontWeight: 500, color: 'var(--parchment-100)',
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>
            {session.filename}
          </p>
          <p style={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)', color: 'var(--ink-400)' }}>
            session:{session.sessionId}
          </p>
        </div>
        <button
          onClick={() => { clearMessages(); onReset(); }}
          title="Upload a new document"
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            color: 'var(--ink-400)', display: 'flex', alignItems: 'center',
            padding: '0.4rem', borderRadius: 'var(--radius-sm)',
            transition: 'color 0.2s, background 0.2s',
          }}
          onMouseOver={(e) => { e.currentTarget.style.color = 'var(--danger)'; e.currentTarget.style.background = 'rgba(255,107,107,0.1)' }}
          onMouseOut={(e) => { e.currentTarget.style.color = 'var(--ink-400)'; e.currentTarget.style.background = 'none' }}
        >
          <Trash2 size={15} />
        </button>
      </div>

      {/* Messages */}
      <div style={{
        flex: 1, overflowY: 'auto', padding: '1.5rem',
        display: 'flex', flexDirection: 'column', gap: '1.25rem',
      }}>
        {messages.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '1.5rem' }}
          >
            <p style={{
              fontFamily: 'var(--font-display)', fontStyle: 'italic', fontWeight: 300,
              fontSize: '1.4rem', color: 'var(--ink-300)', textAlign: 'center',
            }}>
              What would you like to know?
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  onClick={() => ask(q)}
                  style={{
                    background: 'var(--ink-900)', border: '1px solid var(--ink-700)',
                    borderRadius: 'var(--radius-md)', padding: '0.75rem 1rem',
                    color: 'var(--ink-300)', fontSize: '0.875rem', cursor: 'pointer',
                    textAlign: 'left', transition: 'all 0.2s', lineHeight: 1.4,
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.borderColor = 'var(--teal-500)'
                    e.currentTarget.style.color = 'var(--teal-300)'
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.borderColor = 'var(--ink-700)'
                    e.currentTarget.style.color = 'var(--ink-300)'
                  }}
                >
                  {q}
                </button>
              ))}
            </div>
          </motion.div>
        ) : (
          <>
            {messages.map((msg) => <MessageBubble key={msg.id} message={msg} />)}
            {loading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}
              >
                <div style={{
                  width: 28, height: 28, borderRadius: '50%',
                  background: 'linear-gradient(135deg, var(--teal-500), var(--teal-300))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  <span style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--ink-950)', fontFamily: 'var(--font-mono)' }}>AI</span>
                </div>
                <div style={{
                  display: 'flex', gap: '4px', alignItems: 'center',
                  padding: '0.85rem', background: 'var(--ink-900)', borderRadius: 'var(--radius-md)',
                }}>
                  {[0, 1, 2].map((i) => (
                    <span key={i} style={{
                      width: 6, height: 6, borderRadius: '50%', background: 'var(--teal-400)',
                      display: 'block',
                      animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite`,
                    }} />
                  ))}
                </div>
              </motion.div>
            )}
          </>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{
        padding: '1rem 1.25rem',
        borderTop: '1px solid var(--ink-800)',
        background: 'var(--ink-950)',
        flexShrink: 0,
      }}>
        <div style={{
          display: 'flex', gap: '0.6rem', alignItems: 'flex-end',
          background: 'var(--ink-900)', borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--ink-700)', padding: '0.5rem 0.5rem 0.5rem 1rem',
          transition: 'border-color 0.2s',
        }}
          onFocusCapture={(e) => e.currentTarget.style.borderColor = 'var(--teal-500)'}
          onBlurCapture={(e) => e.currentTarget.style.borderColor = 'var(--ink-700)'}
        >
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Ask anything about your document…"
            rows={1}
            style={{
              flex: 1, background: 'none', border: 'none', outline: 'none',
              resize: 'none', fontFamily: 'var(--font-body)', fontSize: '0.9rem',
              color: 'var(--parchment-50)', lineHeight: 1.5,
              maxHeight: 120, overflowY: 'auto',
            }}
            onInput={(e) => {
              e.target.style.height = 'auto'
              e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px'
            }}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || loading}
            style={{
              width: 36, height: 36, borderRadius: 'var(--radius-md)',
              background: input.trim() && !loading ? 'var(--teal-500)' : 'var(--ink-700)',
              border: 'none', cursor: input.trim() && !loading ? 'pointer' : 'not-allowed',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'background 0.2s', flexShrink: 0,
            }}
          >
            {loading
              ? <Loader2 size={16} color="var(--ink-400)" style={{ animation: 'spin 1s linear infinite' }} />
              : <Send size={15} color={input.trim() ? 'var(--ink-950)' : 'var(--ink-400)'} />
            }
          </button>
        </div>
        <p style={{ fontSize: '0.7rem', color: 'var(--ink-600)', textAlign: 'center', marginTop: '0.5rem', fontFamily: 'var(--font-mono)' }}>
          Enter to send · Shift+Enter for newline
        </p>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.3; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1); }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}
