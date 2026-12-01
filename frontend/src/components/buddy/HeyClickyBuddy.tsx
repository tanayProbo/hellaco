import React, { useCallback, useEffect, useRef, useState } from 'react'
import { useStore } from '../../lib/store/store'

type BuddyState = 'idle' | 'listening' | 'thinking' | 'speaking'

interface BuddyMessage {
  id: string
  role: 'user' | 'assistant'
  text: string
  screenshot?: string
  ts: number
}

interface SpeechRecognitionEventLike {
  results: {
    [index: number]: {
      [index: number]: { transcript: string }
      isFinal: boolean
    }
    length: number
  }
}

interface SpeechRecognitionLike {
  continuous: boolean
  interimResults: boolean
  lang: string
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null
  onerror: (() => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}

declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognitionLike
    webkitSpeechRecognition?: new () => SpeechRecognitionLike
  }
}

export function HeyClickyBuddy() {
  const [expanded, setExpanded] = useState(true)
  const [buddyState, setBuddyState] = useState<BuddyState>('idle')
  const [voiceBack, setVoiceBack] = useState(true)
  const [input, setInput] = useState('')
  const [screenPreview, setScreenPreview] = useState<string | null>(null)
  const [messages, setMessages] = useState<BuddyMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: "Hey! I'm Hellaco. Hold the mic to talk, share your screen for context, or type a task below.",
      ts: Date.now(),
    },
  ])

  // Draggable position (bottom-right default)
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null)
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const sendMessageToStore = useStore((s) => s.sendMessage)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, expanded])

  const speak = useCallback(
    (text: string) => {
      if (!voiceBack || typeof window === 'undefined' || !('speechSynthesis' in window)) return
      window.speechSynthesis.cancel()
      const utter = new SpeechSynthesisUtterance(text)
      utter.rate = 1.05
      utter.onstart = () => setBuddyState('speaking')
      utter.onend = () => setBuddyState('idle')
      window.speechSynthesis.speak(utter)
    },
    [voiceBack]
  )

  const handleSend = useCallback(
    async (overrideText?: string) => {
      const text = (overrideText ?? input).trim()
      if (!text && !screenPreview) return

      const userMsg: BuddyMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text: text || 'Look at my screen and help me with this.',
        screenshot: screenPreview ?? undefined,
        ts: Date.now(),
      }

      setMessages((prev) => [...prev, userMsg])
      setInput('')
      setBuddyState('thinking')

      try {
        if (typeof sendMessageToStore === 'function') {
          await sendMessageToStore(userMsg.text)
        }
        const reply = screenPreview
          ? `Got it — I see your screen context and queued: "${userMsg.text}".`
          : `On it! Executing "${userMsg.text}" with Hellaco's guarded loop.`

        setMessages((prev) => [
          ...prev,
          { id: `a-${Date.now()}`, role: 'assistant', text: reply, ts: Date.now() },
        ])
        setScreenPreview(null)
        setBuddyState('idle')
        speak(reply)
      } catch {
        setBuddyState('idle')
      }
    },
    [input, screenPreview, sendMessageToStore, speak]
  )

  const toggleVoice = useCallback(() => {
    if (buddyState === 'listening') {
      recognitionRef.current?.stop()
      setBuddyState('idle')
      return
    }

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) {
      setMessages((prev) => [
        ...prev,
        {
          id: `sys-${Date.now()}`,
          role: 'assistant',
          text: 'Voice input is not supported in this browser — type your request below.',
          ts: Date.now(),
        },
      ])
      return
    }

    const rec = new SR()
    rec.continuous = false
    rec.interimResults = true
    rec.lang = 'en-US'
    rec.onresult = (ev) => {
      let transcript = ''
      let isFinal = false
      for (let i = 0; i < ev.results.length; i++) {
        transcript += ev.results[i][0].transcript
        if (ev.results[i].isFinal) isFinal = true
      }
      setInput(transcript)
      if (isFinal && transcript.trim()) {
        void handleSend(transcript.trim())
      }
    }
    rec.onerror = () => setBuddyState('idle')
    rec.onend = () => setBuddyState((s) => (s === 'listening' ? 'idle' : s))
    recognitionRef.current = rec
    setBuddyState('listening')
    rec.start()
  }, [buddyState, handleSend])

  const captureScreen = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true })
      const video = document.createElement('video')
      video.srcObject = stream
      await video.play()
      const canvas = document.createElement('canvas')
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      const ctx = canvas.getContext('2d')
      ctx?.drawImage(video, 0, 0)
      stream.getTracks().forEach((t) => t.stop())
      setScreenPreview(canvas.toDataURL('image/png'))
      setExpanded(true)
    } catch {
      // User cancelled screen picker
    }
  }, [])

  const onDragStart = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button, input, textarea')) return
    const rect = cardRef.current?.getBoundingClientRect()
    if (!rect) return
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: rect.left,
      origY: rect.top,
    }
    const onMove = (ev: MouseEvent) => {
      if (!dragRef.current) return
      setPos({
        x: Math.max(12, Math.min(window.innerWidth - 360, dragRef.current.origX + (ev.clientX - dragRef.current.startX))),
        y: Math.max(12, Math.min(window.innerHeight - 120, dragRef.current.origY + (ev.clientY - dragRef.current.startY))),
      })
    }
    const onUp = () => {
      dragRef.current = null
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  const orbColor =
    buddyState === 'listening'
      ? '#ef4444'
      : buddyState === 'thinking'
        ? '#f59e0b'
        : buddyState === 'speaking'
          ? '#10b981'
          : '#6366f1'

  const statusLabel =
    buddyState === 'listening'
      ? 'Listening...'
      : buddyState === 'thinking'
        ? 'Thinking...'
        : buddyState === 'speaking'
          ? 'Speaking...'
          : 'Ready'

  return (
    <div
      ref={cardRef}
      style={{
        position: 'fixed',
        ...(pos ? { left: pos.x, top: pos.y } : { right: 20, bottom: 20 }),
        width: expanded ? 360 : 'auto',
        zIndex: 9999,
        borderRadius: expanded ? 20 : 999,
        background: 'rgba(18, 19, 24, 0.92)',
        backdropFilter: 'blur(18px)',
        WebkitBackdropFilter: 'blur(18px)',
        border: '1px solid rgba(255, 255, 255, 0.12)',
        boxShadow: '0 20px 50px rgba(0, 0, 0, 0.45)',
        color: '#f4f4f5',
        fontFamily: 'var(--font-body, system-ui, sans-serif)',
        overflow: 'hidden',
        transition: 'width 0.2s ease, border-radius 0.2s ease',
      }}
    >
      {/* Header / Floating Pill */}
      <div
        onMouseDown={onDragStart}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: expanded ? '12px 14px' : '8px 12px',
          cursor: 'grab',
          borderBottom: expanded ? '1px solid rgba(255,255,255,0.08)' : 'none',
          userSelect: 'none',
        }}
      >
        {/* Expressive Buddy Orb */}
        <div
          style={{
            width: 30,
            height: 30,
            borderRadius: '50%',
            background: `radial-gradient(circle at 30% 30%, #ffffff55, ${orbColor})`,
            boxShadow: `0 0 16px ${orbColor}88`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            transition: 'all 0.25s ease',
          }}
          title={`Hellaco Buddy (${statusLabel})`}
        >
          <div style={{ display: 'flex', gap: 4 }}>
            <span style={{ width: 3.5, height: 5, borderRadius: 2, background: '#fff' }} />
            <span style={{ width: 3.5, height: 5, borderRadius: 2, background: '#fff' }} />
          </div>
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: '-0.01em' }}>Hellaco Buddy</div>
          <div style={{ fontSize: 11, color: '#a1a1aa' }}>{statusLabel}</div>
        </div>

        {/* Mic Button */}
        <button
          type="button"
          onClick={toggleVoice}
          title={buddyState === 'listening' ? 'Stop listening' : 'Push to talk'}
          style={{
            border: 'none',
            borderRadius: 999,
            width: 30,
            height: 30,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            background: buddyState === 'listening' ? '#ef4444' : 'rgba(255,255,255,0.08)',
            color: '#fff',
            fontSize: 13,
          }}
        >
          🎙
        </button>

        {/* Screen Capture Button */}
        <button
          type="button"
          onClick={captureScreen}
          title="Share screen context (captured on demand, never stored)"
          style={{
            border: 'none',
            borderRadius: 999,
            width: 30,
            height: 30,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            background: screenPreview ? '#6366f1' : 'rgba(255,255,255,0.08)',
            color: '#fff',
            fontSize: 13,
          }}
        >
          👁
        </button>

        {/* Expand / Collapse */}
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          title={expanded ? 'Collapse to pill' : 'Expand buddy'}
          style={{
            border: 'none',
            borderRadius: 999,
            width: 28,
            height: 28,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            background: 'transparent',
            color: '#a1a1aa',
            fontSize: 14,
          }}
        >
          {expanded ? '▾' : '▴'}
        </button>
      </div>

      {/* Expanded Body */}
      {expanded && (
        <div style={{ display: 'flex', flexDirection: 'column', maxHeight: 400 }}>
          {/* Messages */}
          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '12px 14px',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              maxHeight: 240,
            }}
          >
            {messages.map((m) => (
              <div
                key={m.id}
                style={{
                  alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '85%',
                  padding: '8px 12px',
                  borderRadius: 14,
                  fontSize: 13,
                  lineHeight: 1.45,
                  background: m.role === 'user' ? '#6366f1' : 'rgba(255,255,255,0.07)',
                  color: '#f4f4f5',
                }}
              >
                {m.screenshot && (
                  <img
                    src={m.screenshot}
                    alt="Screen context"
                    style={{
                      width: '100%',
                      borderRadius: 8,
                      marginBottom: 6,
                      border: '1px solid rgba(255,255,255,0.15)',
                    }}
                  />
                )}
                {m.text}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Screen Context Preview */}
          {screenPreview && (
            <div
              style={{
                margin: '0 14px 8px',
                padding: '6px 10px',
                borderRadius: 10,
                background: 'rgba(99, 102, 241, 0.15)',
                border: '1px solid rgba(99, 102, 241, 0.35)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: 11,
                color: '#c7d2fe',
              }}
            >
              <span>Screen frame attached (not stored)</span>
              <button
                type="button"
                onClick={() => setScreenPreview(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#c7d2fe',
                  cursor: 'pointer',
                  fontSize: 12,
                }}
              >
                ✕
              </button>
            </div>
          )}

          {/* Quick Chips */}
          <div
            style={{
              display: 'flex',
              gap: 6,
              padding: '0 14px 8px',
              flexWrap: 'wrap',
            }}
          >
            {['Summarize screen', 'Check approvals', 'Run agent task'].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => void handleSend(chip)}
                style={{
                  border: '1px solid rgba(255,255,255,0.12)',
                  background: 'rgba(255,255,255,0.04)',
                  color: '#d4d4d8',
                  borderRadius: 999,
                  padding: '4px 10px',
                  fontSize: 11,
                  cursor: 'pointer',
                }}
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              void handleSend()
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 14px',
              borderTop: '1px solid rgba(255,255,255,0.08)',
            }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Hellaco anything..."
              style={{
                flex: 1,
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 10,
                padding: '8px 10px',
                color: '#fff',
                fontSize: 13,
                outline: 'none',
              }}
            />
            <button
              type="button"
              onClick={() => setVoiceBack((v) => !v)}
              title={voiceBack ? 'Voice replies ON' : 'Voice replies OFF'}
              style={{
                border: 'none',
                background: 'transparent',
                color: voiceBack ? '#10b981' : '#71717a',
                cursor: 'pointer',
                fontSize: 14,
              }}
            >
              {voiceBack ? '🔊' : '🔇'}
            </button>
            <button
              type="submit"
              style={{
                border: 'none',
                borderRadius: 10,
                padding: '8px 12px',
                background: '#6366f1',
                color: '#fff',
                fontWeight: 600,
                fontSize: 12,
                cursor: 'pointer',
              }}
            >
              Send
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
