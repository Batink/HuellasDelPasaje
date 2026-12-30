import { useRef, useState } from 'react'
import { NavLink } from 'react-router-dom'
import SearchBox from '../SearchBox/SearchBox.jsx'
import iconUrl from '../../assets/images/icono-huellas.svg'
import { navItems } from '../../data/navigation.mock.js'
import './MainNav.css'

export default function MainNav() {
  const [isPanelOpen, setIsPanelOpen] = useState(false)
  const toggleRef = useRef(null)

  // Escape cierra el panel móvil.
  function handleKeyDown(event) {
    if (event.key !== 'Escape' || !isPanelOpen) return
    setIsPanelOpen(false)
    toggleRef.current?.focus()
  }

  function closePanel() {
    setIsPanelOpen(false)
  }

  return (
    <nav className="main-nav" aria-label="Principal" onKeyDown={handleKeyDown}>
      <button
        ref={toggleRef}
        type="button"
        className="main-nav__toggle"
        aria-expanded={isPanelOpen}
        aria-controls="main-nav-panel"
        onClick={() => setIsPanelOpen((current) => !current)}
      >
        <span className="main-nav__toggle-icon" aria-hidden="true" />
        Menú
      </button>

      <div id="main-nav-panel" className={`main-nav__panel${isPanelOpen ? ' is-open' : ''}`}>
        <ul className="main-nav__list" role="list">
          <li>
            <NavLink to="/" end className="main-nav__link" onClick={closePanel}>
              Inicio
            </NavLink>
          </li>
          {navItems.map((item) => (
            <li key={item.id}>
              {item.href ? (
                <a className="main-nav__link" href={item.href} onClick={closePanel}>
                  {item.label}
                </a>
              ) : (
                // TODO: enlazar cuando exista su página.
                <button type="button" className="main-nav__link">
                  {item.label}
                </button>
              )}
            </li>
          ))}
        </ul>

        <div className="main-nav__tools">
          <SearchBox />
          {/* TODO: abrir el inicio de sesión cuando exista. */}
          <button type="button" className="main-nav__link">
            <img className="main-nav__icon" src={iconUrl} alt="" width="37" height="34" />
            Iniciar sesión
          </button>
        </div>
      </div>
    </nav>
  )
}
