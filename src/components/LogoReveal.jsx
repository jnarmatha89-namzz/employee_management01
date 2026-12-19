import { useEffect, useRef } from 'react'
import '@fontsource/poppins/600.css'
import './LogoReveal.css'

// d = stripe shape, guide = line used to "draw" the stripe from the bottom
const STRIPES = [
  {
    id: 'green', color: '#a0c905', delay: 0.2,
    d: 'M218 316 L235 316 L264 369 L225 369 C205 369 198 377 191 392 L170 439 L121 439 L154 364 C168 332 188 317 218 316 Z',
    guide: 'M138 460 L172 382 C188 348 204 342 262 342',
  },
  {
    id: 'blue', color: '#5479bf', delay: 0.45,
    d: 'M155 231 L194 231 L224 287 L191 287 C168 287 158 298 150 316 L93 439 L27 439 L97 280 C110 250 128 232 155 231 Z',
    guide: 'M50 462 L126 290 C140 262 156 258 226 258',
  },
  {
    id: 'orange', color: '#ec9108', delay: 0.7,
    d: 'M159 140 L212 140 C245 140 258 158 267 177 L389 439 L329 439 L224 224 C216 207 205 197 188 197 L133 197 Z',
    guide: 'M370 464 L244 196 C233 174 220 168 130 168',
  },
  {
    id: 'red', color: '#e14329', delay: 0.95,
    d: 'M189 62 Q218 52 250 52 C285 52 299 72 309 92 L483 439 L425 439 L262 125 C255 111 245 107 230 107 L171 107 Z',
    guide: 'M466 464 L283 96 C272 78 255 78 166 82',
  },
]

const NAME = 'AKTWINS'
const DURATION = 6000

export default function LogoReveal({ onComplete, hidden = false }) {
  const done = useRef(onComplete)
  done.current = onComplete

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = setTimeout(() => done.current?.(), reduced ? 1200 : DURATION)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className={`reveal${hidden ? ' reveal--hidden' : ''}`} aria-hidden={hidden}>
      <div className="reveal__stage">
        <svg className="reveal__logo" viewBox="10 36 490 420" role="img" aria-label="Aktwins logo">
          <defs>
            {STRIPES.map((s) => (
              <mask key={s.id} id={`mask-${s.id}`} maskUnits="userSpaceOnUse" x="0" y="0" width="520" height="480">
                <path className="reveal__guide" d={s.guide} pathLength="1" style={{ animationDelay: `${s.delay}s` }} />
              </mask>
            ))}
            <clipPath id="logo-clip">
              {STRIPES.map((s) => <path key={s.id} d={s.d} />)}
            </clipPath>
            <linearGradient id="shine" x1="0" x2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.5" stopColor="#fff" stopOpacity="0.75" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
          </defs>

          {STRIPES.map((s) => (
            <g key={s.id} mask={`url(#mask-${s.id})`}>
              <path d={s.d} fill={s.color} />
            </g>
          
          ))}

          <g clipPath="url(#logo-clip)">
            <g transform="skewX(-22)">
              <rect className="reveal__shine" x="0" y="0" width="110" height="480" fill="url(#shine)" />
            </g>
          </g>
        </svg>

        <h2 className="reveal__name" aria-label="Aktwins">
          {[...NAME].map((letter, i) => (
            <span key={i} aria-hidden="true" style={{ animationDelay: `${2.6 + i * 0.1}s` }}>
              {letter}
            </span>
          ))}
        </h2>

        <div className="reveal__bar">
          {STRIPES.map((s) => <i key={s.id} style={{ background: s.color }} />)}
        </div>
      </div>

     
    
    </div>
  )
}