import { useRef, useState } from 'react'
import { NavLink } from 'react-router-dom'
import SearchBox from '../SearchBox/SearchBox.jsx'
import iconUrl from '../../assets/images/icono-huellas.svg'
import { navItems } from '../../data/navigation.mock.js'
import './MainNav.css'

function NavItem({ item, onNavigate }) {
  // TODO: enlazar cuando exista su página.
  if (!item.href) {
    return (
      <button type="button" className="main-nav__link">
        {item.label}
      </button>
    )
  }
  // Las anclas de la portada no son páginas: no llevan marca de "página activa".
  if (item.href.includes('#')) {
    return (
      <a className="main-nav__link" href={item.href} onClick={onNavigate}>
        {item.label}
      </a>
    )
  }
  return (
    <NavLink to={item.href} className="main-nav__link" onClick={onNavigate}>
      {item.label}
    </NavLink>
  )
}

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
            <NavLink to="/" end className="main-nav__link main-nav__link--home" onClick={closePanel}>
              Inicio
            </NavLink>
          </li>
          {navItems.map((item) => (
            <li key={item.id}>
              <NavItem item={item} onNavigate={closePanel} />
            </li>
          ))}
        </ul>

        <div className="main-nav__tools">
          <SearchBox onSearch={closePanel} />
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
