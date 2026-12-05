import React, { useState, useEffect, useLayoutEffect, useRef } from 'react'
import { Plus, LogIn, LogOut, User, Search } from 'lucide-react'
import NexioLogo from './NexioLogo'
import './Header.css'

const NAV_LINKS = [
  { label: 'Home', targetView: 'landing', hash: '#home' },
  { label: 'Design', targetView: 'design', hash: '#design' },
  { label: 'AI Tools', targetView: 'ai-tools', hash: '#ai-tools' },
  { label: 'Skills', targetView: 'skills', hash: '#skills' },
  { label: 'Editing', targetView: 'editing', hash: '#editing' },
]

export default function Header({ currentView = 'landing', onNavigate, onAddLink, onOpenSearch, user, onLogin, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const navRef = useRef(null)
  const pillRef = useRef(null)
  const linkRefs = useRef({})
  const [pillStyle, setPillStyle] = useState(() => {
    const prev = typeof window !== 'undefined' ? window.__nexioNavPillRect : null
    return prev
      ? { left: prev.left, width: prev.width, opacity: 1, animate: false }
      : { left: 0, width: 0, opacity: 0, animate: false }
  })

  useLayoutEffect(() => {
    const activeEl = linkRefs.current[currentView]
    if (!activeEl || !navRef.current) {
      setPillStyle((prev) => ({ ...prev, opacity: 0 }))
      return
    }

    const targetLeft = activeEl.offsetLeft
    const targetWidth = activeEl.offsetWidth
    const prevRect = typeof window !== 'undefined' ? window.__nexioNavPillRect : null

    if (prevRect && (prevRect.left !== targetLeft || prevRect.width !== targetWidth)) {
      setPillStyle({ left: prevRect.left, width: prevRect.width, opacity: 1, animate: false })
      let raf2 = 0
      const raf1 = requestAnimationFrame(() => {
        if (pillRef.current) {
          void pillRef.current.getBoundingClientRect()
        }
        raf2 = requestAnimationFrame(() => {
          setPillStyle({ left: targetLeft, width: targetWidth, opacity: 1, animate: true })
        })
      })
      window.__nexioNavPillRect = { left: targetLeft, width: targetWidth }
      return () => {
        cancelAnimationFrame(raf1)
        if (raf2) cancelAnimationFrame(raf2)
      }
    }

    setPillStyle({ left: targetLeft, width: targetWidth, opacity: 1, animate: false })
    if (typeof window !== 'undefined') {
      window.__nexioNavPillRect = { left: targetLeft, width: targetWidth }
    }
  }, [currentView])

  useEffect(() => {
    const handleResize = () => {
      const activeEl = linkRefs.current[currentView]
      if (!activeEl) return
      const next = { left: activeEl.offsetLeft, width: activeEl.offsetWidth }
      setPillStyle({ ...next, opacity: 1, animate: false })
      if (typeof window !== 'undefined') {
        window.__nexioNavPillRect = next
      }
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [currentView])

  const getStoredUser = () => {
    try {
      const stored = localStorage.getItem('nexio_auth')
      if (stored) {
        const parsed = JSON.parse(stored)
        if (parsed.expiresAt && Date.now() > parsed.expiresAt) {
          localStorage.removeItem('nexio_auth')
          return null
        }
        return parsed
      }
    } catch {
      return null
    }
    return null
  }

  const [currentUser, setCurrentUser] = useState(() => {
    if (user !== undefined && user !== null) return user
    return getStoredUser()
  })

  useEffect(() => {
    if (user !== undefined) {
      setCurrentUser(user)
    } else {
      setCurrentUser(getStoredUser())
    }
  }, [user])

  useEffect(() => {
    const handleAuthSync = () => {
      setCurrentUser(getStoredUser())
    }

    window.addEventListener('storage', handleAuthSync)
    window.addEventListener('nexio_auth_updated', handleAuthSync)
    return () => {
      window.removeEventListener('storage', handleAuthSync)
      window.removeEventListener('nexio_auth_updated', handleAuthSync)
    }
  }, [])

  const handleNavClick = (e, targetView, hash) => {
    e.preventDefault()
    setMenuOpen(false)
    if (onNavigate) {
      onNavigate(targetView)
      return
    }
    const el = document.getElementById(hash.replace('#', ''))
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } else {
      window.location.hash = hash
    }
  }

  const handleLoginClick = () => {
    if (onLogin) {
      onLogin()
    } else if (onNavigate) {
      onNavigate('login')
    } else {
      window.location.hash = '#login'
    }
  }

  /* Close mobile menu on outside click */
  useEffect(() => {
    if (!menuOpen) return
    const close = (e) => {
      if (!e.target.closest('.v-header')) setMenuOpen(false)
    }
    document.addEventListener('pointerdown', close)
    const esc = (e) => e.key === 'Escape' && setMenuOpen(false)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', esc)
    }
  }, [menuOpen])

  return (
    <header className={`v-header${menuOpen ? ' menu-open' : ''}`}>
      <div className="v-header-container">
        {/* Brand: Nexio-Hub */}
        <a
          className="v-brand cursor-pointer"
          href="#"
          onClick={(e) => {
            e.preventDefault()
            if (onNavigate) onNavigate('landing')
            else window.location.hash = '#home'
          }}
          aria-label="Nexio-Hub Home"
        >
          <NexioLogo size={32} showHub={true} variant="dark" />
        </a>

        {/* Desktop nav */}
        <div
          className={`v-header-actions${menuOpen ? ' open' : ''}`}
          id="tablet-navigation"
        >
          <nav className="v-nav" aria-label="Primary" ref={navRef}>
            <span
              ref={pillRef}
              className="v-nav-pill"
              aria-hidden="true"
              style={{
                transform: `translate3d(${pillStyle.left}px, 0, 0)`,
                width: `${pillStyle.width}px`,
                opacity: pillStyle.opacity,
                transition: pillStyle.animate
                  ? 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), width 0.35s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.15s ease'
                  : 'none',
              }}
            />
            {NAV_LINKS.map(({ label, targetView, hash }) => {
              const isActive = currentView === targetView
              return (
                <a
                  key={label}
                  ref={(el) => {
                    if (el) linkRefs.current[targetView] = el
                  }}
                  href={hash}
                  className={`v-nav-link cursor-pointer ${isActive ? 'active' : ''}`}
                  onClick={(e) => handleNavClick(e, targetView, hash)}
                >
                  {label}
                </a>
              )
            })}
          </nav>
        </div>

        {/* Right side buttons */}
        <div className="v-header-right">
          <button
            type="button"
            onClick={() => {
              if (onOpenSearch) onOpenSearch()
              else window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true }))
            }}
            className="v-search-pill-btn"
            aria-label="Quick search"
          >
            <Search size={14} className="v-search-icon" />
            <span className="v-search-text">Search...</span>
          </button>

          {currentUser ? (
            /* ── Logged-in: show Add Link + Dashboard + user avatar ── */
            <>
              {onAddLink && (
                <button
                  className="v-add-link-btn cursor-pointer whitespace-nowrap shrink-0"
                  type="button"
                  onClick={onAddLink}
                >
                  <Plus size={15} strokeWidth={2.5} />
                  Add Link
                </button>
              )}

              <button
                className="v-primary-cta cursor-pointer whitespace-nowrap shrink-0"
                type="button"
                onClick={() => {
                  if (onNavigate) onNavigate('app')
                  else window.location.hash = '#dashboard'
                }}
              >
                Dashboard
              </button>
            </>
          ) : (
            /* ── Not logged in: show Login only ── */
            <>
              <button
                className="v-primary-cta cursor-pointer"
                type="button"
                onClick={handleLoginClick}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  boxShadow: 'none',
                }}
              >
                <LogIn size={15} strokeWidth={2.5} />
                Login
              </button>
            </>
          )}
        </div>

        {/* Hamburger toggle */}
        <button
          className="v-menu-toggle"
          type="button"
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>
    </header>
  )
}
