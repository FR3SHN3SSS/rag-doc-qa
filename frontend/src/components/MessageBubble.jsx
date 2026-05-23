import React from 'react'
import ReactMarkdown from 'react-markdown'
import { motion } from 'framer-motion'
import { BookOpen } from 'lucide-react'

const roleStyles = {
  user: {
    bubble: {
      background: 'var(--ink-800)',
      borderRadius: 'var(--radius-lg) var(--radius-lg) 4px var(--radius-lg)',
      alignSelf: 'flex-end',
      maxWidth: '75%',
      padding: '0.85rem 1.1rem',
      color: 'var(--parchment-100)',
    },
    wrap: { display: 'flex', justifyContent: 'flex-end' },
  },
  assistant: {
    bubble: {
      background: 'transparent',
      borderRadius: 0,
      alignSelf: 'flex-start',
      maxWidth: '88%',
      padding: '0.25rem 0',
      color: 'var(--parchment-50)',
    },
    wrap: { display: 'flex', justifyContent: 'flex-start', gap: '0.75rem', alignItems: 'flex-start' },
  },
}

const avatarStyles = {
  user: null,
  assistant: {
    width: 28,
    height: 28,
    borderRadius: '50%',
    background: 'linear-gradient(135deg, var(--teal-500), var(--teal-300))',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    marginTop: 2,
  },
}

const markdownComponents = {
  p: ({ children }) => (
    <p style={{ lineHeight: 1.7, marginBottom: '0.6em', fontSize: '0.95rem' }}>{children}</p>
  ),
  code: ({ inline, children }) =>
    inline ? (
      <code style={{
        fontFamily: 'var(--font-mono)',
        fontSize: '0.82em',
        background: 'var(--ink-800)',
        padding: '0.1em 0.4em',
        borderRadius: 4,
        color: 'var(--teal-300)',
      }}>
        {children}
      </code>
    ) : (
      <pre style={{
        fontFamily: 'var(--font-mono)',
        fontSize: '0.82rem',
        background: 'var(--ink-900)',
        padding: '1rem',
        borderRadius: 'var(--radius-md)',
        overflowX: 'auto',
        margin: '0.75rem 0',
        borderLeft: '3px solid var(--teal-500)',
      }}>
        <code>{children}</code>
      </pre>
    ),
  ul: ({ children }) => <ul style={{ paddingLeft: '1.2rem', marginBottom: '0.6em' }}>{children}</ul>,
  ol: ({ children }) => <ol style={{ paddingLeft: '1.2rem', marginBottom: '0.6em' }}>{children}</ol>,
  li: ({ children }) => <li style={{ marginBottom: '0.25rem', fontSize: '0.95rem', lineHeight: 1.6 }}>{children}</li>,
  strong: ({ children }) => <strong style={{ color: 'var(--parchment-100)', fontWeight: 500 }}>{children}</strong>,
}

export default function MessageBubble({ message }) {
  const { role, content, sources } = message
  const s = roleStyles[role]

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      style={s.wrap}
    >
      {role === 'assistant' && (
        <div style={avatarStyles.assistant}>
          <span style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--ink-950)', fontFamily: 'var(--font-mono)' }}>
            AI
          </span>
        </div>
      )}

      <div>
        <div style={s.bubble}>
          {role === 'user' ? (
            <p style={{ fontSize: '0.95rem', lineHeight: 1.6 }}>{content}</p>
          ) : (
            <ReactMarkdown components={markdownComponents}>{content}</ReactMarkdown>
          )}
        </div>

        {sources && sources.length > 0 && (
          <div style={{ marginTop: '0.5rem', display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
            {sources.map((src, i) => (
              <span
                key={i}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                  fontSize: '0.72rem',
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--teal-400)',
                  background: 'var(--teal-glow)',
                  padding: '0.2rem 0.6rem',
                  borderRadius: 99,
                  border: '1px solid rgba(0,212,184,0.2)',
                }}
              >
                <BookOpen size={10} />
                {src}
              </span>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  )
}
