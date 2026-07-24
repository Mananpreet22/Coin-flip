import { useState, useRef, useCallback, useEffect } from 'react'

const HISTORY_LIMIT = 10

// ── SVG coin faces ──────────────────────────────────────────────────────────

function HeadsFace() {
  const rays = Array.from({ length: 12 }, (_, i) => i * 30)
  return (
    <svg viewBox="0 0 200 200" className="w-full h-full rounded-full" aria-hidden>
      <defs>
        <radialGradient id="gold-bg" cx="38%" cy="30%" r="75%">
          <stop offset="0%"   stopColor="#fdf3d0" />
          <stop offset="50%"  stopColor="#d4a847" />
          <stop offset="100%" stopColor="#7a5412" />
        </radialGradient>
        <radialGradient id="gold-face" cx="40%" cy="35%" r="60%">
          <stop offset="0%"   stopColor="#fff9e6" />
          <stop offset="60%"  stopColor="#e8c060" />
          <stop offset="100%" stopColor="#a07828" />
        </radialGradient>
      </defs>

      {/* rim */}
      <circle cx="100" cy="100" r="97" fill="url(#gold-bg)" />
      <circle cx="100" cy="100" r="97" fill="none" stroke="#5a3e0a" strokeWidth="3" opacity="0.6" />
      <circle cx="100" cy="100" r="88" fill="none" stroke="#ffe8a0" strokeWidth="1.5" opacity="0.5" />

      {/* sun rays */}
      <g stroke="#8a6010" strokeWidth="3" strokeLinecap="round">
        {rays.map(deg => (
          <line
            key={deg}
            x1="0" y1="0" x2="0" y2="-22"
            transform={`rotate(${deg} 100 100) translate(100 37)`}
          />
        ))}
      </g>

      {/* sun face disc */}
      <circle cx="100" cy="100" r="40" fill="url(#gold-face)" stroke="#8a6010" strokeWidth="2" />

      {/* eyes */}
      <ellipse cx="88"  cy="94" rx="5" ry="6" fill="#5a3e0a" />
      <ellipse cx="112" cy="94" rx="5" ry="6" fill="#5a3e0a" />
      {/* smile */}
      <path d="M 85 110 Q 100 122 115 110" stroke="#5a3e0a" strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* shine */}
      <ellipse cx="85" cy="86" rx="13" ry="8" fill="white" opacity="0.4" />
    </svg>
  )
}

function TailsFace() {
  const stars = [
    { x: 52,  y: 56,  s: 5   },
    { x: 138, y: 130, s: 6.5 },
    { x: 142, y: 54,  s: 4   },
    { x: 60,  y: 138, s: 3.5 },
  ]
  return (
    <svg viewBox="0 0 200 200" className="w-full h-full rounded-full" aria-hidden>
      <defs>
        <radialGradient id="silver-bg" cx="60%" cy="28%" r="78%">
          <stop offset="0%"   stopColor="#eef2fa" />
          <stop offset="48%"  stopColor="#8492b8" />
          <stop offset="100%" stopColor="#1a2248" />
        </radialGradient>
        <linearGradient id="moon-fill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%"   stopColor="#f4f7fe" />
          <stop offset="100%" stopColor="#9eaac8" />
        </linearGradient>
      </defs>

      {/* rim */}
      <circle cx="100" cy="100" r="97" fill="url(#silver-bg)" />
      <circle cx="100" cy="100" r="97" fill="none" stroke="#111830" strokeWidth="3" opacity="0.6" />
      <circle cx="100" cy="100" r="88" fill="none" stroke="#e8edf8" strokeWidth="1.5" opacity="0.4" />

      {/* crescent */}
      <path
        d="M 115 52 A 50 50 0 1 0 115 148 A 38 38 0 1 1 115 52 Z"
        fill="url(#moon-fill)"
        stroke="#2e3d6a"
        strokeWidth="2"
      />

      {/* stars */}
      {stars.map((s, i) => (
        <rect
          key={i}
          x={s.x} y={s.y}
          width={s.s} height={s.s}
          fill="#dde4f5"
          opacity="0.9"
          transform={`rotate(45 ${s.x + s.s / 2} ${s.y + s.s / 2})`}
        />
      ))}

      {/* shine */}
      <ellipse cx="116" cy="82" rx="10" ry="6" fill="white" opacity="0.35" />
    </svg>
  )
}

// ── History pip ─────────────────────────────────────────────────────────────

function Pip({ side, index }) {
  return (
    <span
      title={side === 'heads' ? 'Heads ☀' : 'Tails 🌙'}
      className="inline-block w-3.5 h-3.5 rounded-full animate-pip_pop"
      style={{
        animationDelay: `${index * 18}ms`,
        background: side === 'heads'
          ? 'radial-gradient(circle at 35% 30%, #fdf3d0, #c9902a)'
          : 'radial-gradient(circle at 65% 28%, #eef2fa, #4e5d8a)',
        boxShadow: side === 'heads'
          ? 'inset 0 0 0 1px rgba(0,0,0,0.25)'
          : 'inset 0 0 0 1px rgba(0,0,0,0.3)',
      }}
    />
  )
}

// ── Main component ───────────────────────────────────────────────────────────

export default function CoinFlip() {
  const [rotation, setRotation]   = useState(0)
  const [isFlipping, setIsFlipping] = useState(false)
  const [result, setResult]       = useState(null)   // 'heads' | 'tails'
  const [history, setHistory]     = useState([])
  const [landing, setLanding]     = useState(false)
  const [resultKey, setResultKey] = useState(0)      
  const timeoutRef = useRef(null)

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => () => clearTimeout(timeoutRef.current), [])

  const flip = useCallback(() => {
    if (isFlipping) return
    setIsFlipping(true)
    setLanding(false)

    const outcome = Math.random() < 0.5 ? 'heads' : 'tails'

    //  which face is currently up and add rotations to land on outcome
    const currentFaceIndex = Math.round(rotation / 180) % 2 
    const targetFaceIndex  = outcome === 'heads' ? 0 : 1
    const faceCorrection   = currentFaceIndex === targetFaceIndex ? 0 : 180
    const spins            = prefersReduced ? 1 : 4 + Math.floor(Math.random() * 3)
    const nextRotation     = rotation + spins * 360 + faceCorrection
    const duration         = prefersReduced ? 350 : 1400

    setRotation(nextRotation)

    timeoutRef.current = setTimeout(() => {
      setResult(outcome)
      setResultKey(k => k + 1)
      setHistory(prev => [...prev.slice(-(HISTORY_LIMIT - 1)), outcome])
      setIsFlipping(false)
      setLanding(true)
      setTimeout(() => setLanding(false), 600)
    }, duration)
  }, [rotation, isFlipping, prefersReduced])

  const handleKey = (e) => {
    if (e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault()
      flip()
    }
  }

  const headsCount = history.filter(h => h === 'heads').length
  const tailsCount = history.filter(h => h === 'tails').length

  let streak = 0
  if (history.length > 0) {
    const last = history[history.length - 1]
    for (let i = history.length - 1; i >= 0; i--) {
      if (history[i] === last) streak++
      else break
    }
  }

  const flipDuration = prefersReduced ? 350 : 1400

  return (
    <div className="flex flex-col items-center gap-8 px-6 py-10 w-full max-w-sm">

      {/* Eyebrow */}
      <p className="font-mono text-[11px] tracking-[0.35em] uppercase text-amber-400/70 select-none">
        coin flip
      </p>

      {/* Stage */}
      <div className="relative flex items-center justify-center" style={{ width: 200, height: 200 }}>
        {/* drop shadow */}
        <div
          className="absolute bottom-[-24px] left-1/2 -translate-x-1/2 rounded-full blur-md opacity-50 transition-opacity duration-700"
          style={{ width: 140, height: 20, background: 'rgba(0,0,0,0.6)' }}
        />

        {/* handles bounce */}
        <div
          role="button"
          tabIndex={0}
          aria-label={isFlipping ? 'Flipping…' : 'Flip the coin'}
          aria-disabled={isFlipping}
          onClick={flip}
          onKeyDown={handleKey}
          className={[
            'w-full h-full rounded-full cursor-pointer select-none',
            'focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-400 focus-visible:outline-offset-4',
            'perspective-1000',
            landing ? 'animate-bounce_land' : '',
          ].join(' ')}
        >
          {/* 3-D rotating disc */}
          <div
            className="coin-inner w-full h-full transform-style-3d"
            style={{
              transition: `transform ${flipDuration}ms cubic-bezier(0.22, 0.61, 0.36, 1)`,
              transform: `rotateY(${rotation}deg)`,
            }}
          >
            {/* HEADS – front */}
            <div className="absolute inset-0 backface-hidden rounded-full shadow-2xl">
              <HeadsFace />
            </div>

            {/* TAILS – back */}
            <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-full shadow-2xl">
              <TailsFace />
            </div>
          </div>
        </div>
      </div>

      {/* Result */}
      <div className="h-7 flex items-center" aria-live="polite">
        {isFlipping ? (
          <span className="font-mono text-sm text-slate-400 tracking-widest">tumbling…</span>
        ) : result ? (
          <span
            key={resultKey}
            className="animate-result_in font-mono text-base font-semibold tracking-wide"
            style={{ color: result === 'heads' ? '#d4a847' : '#94a3b8' }}
          >
            {result === 'heads' ? '☀  Heads' : '🌙  Tails'}
          </span>
        ) : (
          <span className="font-mono text-sm text-slate-500 tracking-wide">tap to flip</span>
        )}
      </div>

      {/* Flip button */}
      <button
        onClick={flip}
        disabled={isFlipping}
        className={[
          'px-8 py-3 rounded-full font-mono text-sm font-semibold tracking-widest uppercase',
          'transition-all duration-150 select-none',
          isFlipping
            ? 'bg-slate-800 text-slate-600 cursor-not-allowed'
            : 'bg-amber-400 text-slate-950 hover:bg-amber-300 active:scale-95 shadow-lg shadow-amber-900/30',
        ].join(' ')}
      >
        {isFlipping ? 'Flipping…' : 'Flip'}
      </button>

      {/* Divider */}
      <div
        className="w-full h-px opacity-20"
        style={{ background: 'linear-gradient(90deg, transparent, #d4a847 30%, #d4a847 70%, transparent)' }}
      />

      {/* Stats row */}
      <div className="w-full grid grid-cols-3 gap-2 text-center">
        {[
          { label: 'Heads', value: headsCount, color: '#d4a847' },
          { label: 'Tails', value: tailsCount, color: '#94a3b8' },
          { label: 'Streak', value: streak,     color: '#e2e8f0' },
        ].map(({ label, value, color }) => (
          <div key={label} className="flex flex-col gap-1">
            <span className="font-mono text-2xl font-semibold" style={{ color }}>
              {String(value).padStart(2, '0')}
            </span>
            <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-slate-500">
              {label}
            </span>
          </div>
        ))}
      </div>

      {/* History pips */}
      {history.length > 0 && (
        <div className="flex flex-wrap gap-2 justify-center min-h-[20px]">
          {history.map((side, i) => (
            <Pip key={i} side={side} index={i} />
          ))}
        </div>
      )}

       {/* Keyboard hint  */}
      <p className="font-mono text-[11px] text-slate-600 tracking-wide select-none">
        or press <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700 text-[10px]">space</kbd>
      </p>

    </div>
  )
}
