'use client'
import { useCallback, useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { AppProvider, useApp } from '@/lib/store'
import { TransitionProvider, TLink } from './Transition'
import Background from './Background'
import Banner from './Banner'
import Settings from './Settings'
import EntityForm from './EntityForm'
import { SITE_TITLE, TAGLINE, QUOTE, OWNER_NAME } from '@/lib/config'
import { DEFAULTS, applyTheme, readTheme, saveTheme } from '@/lib/theme'

const NAV = [['To-do', '/'], ['Tulisan', '/writing']]

function Logo() {
  return (
    <svg viewBox="0 0 48 48" className="logo" aria-hidden="true">
      <circle cx="24" cy="24" r="22" fill="none" stroke="currentColor" strokeWidth="2.4" />
      <path d="M24 10v28M14 17c0 4 4 4 4 8s-4 4-4 8M34 17c0 4-4 4-4 8s4 4 4 8M18 15h12M18 33h12" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="24" cy="24" r="3" fill="var(--accent)" />
    </svg>
  )
}

function Frame({ children }) {
  const { mode, problem, hasLocal, importLocal, form, toast } = useApp()
  const pathname = usePathname()
  const [theme, setTheme] = useState(DEFAULTS)
  const [showSet, setShowSet] = useState(false)
  useEffect(() => { const t = readTheme(); setTheme(t); applyTheme(t) }, [])
  const changeTheme = useCallback((t) => { setTheme(t); applyTheme(t); saveTheme(t) }, [])

  return (
    <>
      <Background />
      <header className="hero"><Banner /></header>
      <div className="wrap">
        <div className="titlebar">
          <TLink href="/" color="var(--accent)" label={SITE_TITLE} className="brand"><Logo /></TLink>
          <div className="tt">
            <h1>{SITE_TITLE} <small>({OWNER_NAME})</small></h1>
            <p className="tag">{TAGLINE}</p>
          </div>
          <nav className="topnav">
            {NAV.map(([n, h]) => <TLink key={h} href={h} color="var(--accent)" label={n} className={`nav-a ${pathname === h ? 'on' : ''}`}>{n}</TLink>)}
          </nav>
          <blockquote className="quote">“{QUOTE}”</blockquote>
          <div className="tb-act"><button className="icon-btn" onClick={() => setShowSet(true)} aria-label="Pengaturan tampilan">⚙</button></div>
        </div>

        {mode === 'local' && (
          <p className="notice">💾 Mode browser: data tersimpan di perangkat ini saja{problem ? ` (${problem})` : ''}. Sambungkan database kalau mau sinkron antar perangkat.</p>
        )}
        {mode === 'db' && hasLocal && (
          <p className="notice">Ada data lama di browser ini. <button className="btn solid sm" onClick={importLocal}>Pindahkan ke database</button></p>
        )}
        <main>{children}</main>
        <footer className="foot">{SITE_TITLE} · {OWNER_NAME}</footer>
      </div>

      {showSet && <Settings theme={theme} onChange={changeTheme} onClose={() => setShowSet(false)} />}
      {form && <EntityForm key={form.kind + (form.initial.id || 'new')} />}
      {toast && <div className="toast" role="status">{toast}</div>}
    </>
  )
}

export default function Shell({ children }) {
  return (
    <AppProvider>
      <TransitionProvider>
        <Frame>{children}</Frame>
      </TransitionProvider>
    </AppProvider>
  )
}
