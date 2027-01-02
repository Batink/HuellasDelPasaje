import { useEffect, useId, useRef, useState } from 'react'
import ChevronIcon from '../icons/ChevronIcon.jsx'
import './FilterMenu.css'

/**
 * Botón rojo que despliega una lista de opciones `{ value, label }`.
 * Con `multiple` se pueden marcar varias; si no, al elegir una se cierra.
 */
export default function FilterMenu({ className = '', label, legend = label, options, selected, multiple = false, onChange }) {
  const [isOpen, setIsOpen] = useState(false)
  const rootRef = useRef(null)
  const buttonRef = useRef(null)
  const panelId = useId()

  useEffect(() => {
    if (!isOpen) return
    function closeIfOutside(event) {
      if (!rootRef.current.contains(event.target)) setIsOpen(false)
    }
    document.addEventListener('pointerdown', closeIfOutside)
    document.addEventListener('focusin', closeIfOutside)
    return () => {
      document.removeEventListener('pointerdown', closeIfOutside)
      document.removeEventListener('focusin', closeIfOutside)
    }
  }, [isOpen])

  function close() {
    setIsOpen(false)
    buttonRef.current.focus()
  }

  function handleKeyDown(event) {
    if (!isOpen) return
    // En una lista de una sola opción, las flechas ya eligen: Enter solo confirma.
    if (event.key === 'Escape' || (event.key === 'Enter' && event.target.type === 'radio')) {
      event.preventDefault()
      close()
    }
  }

  function toggle(value) {
    if (!multiple) return onChange([value])
    onChange(selected.includes(value) ? selected.filter((item) => item !== value) : [...selected, value])
  }

  return (
    <div ref={rootRef} className={`filter-menu ${className}`} onKeyDown={handleKeyDown}>
      <button
        ref={buttonRef}
        type="button"
        className="filter-menu__button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((current) => !current)}
      >
        {label}
        <ChevronIcon />
      </button>

      <fieldset id={panelId} className="filter-menu__panel" hidden={!isOpen}>
        <legend className="visually-hidden">{legend}</legend>
        {options.map((option) => (
          <label key={option.value} className="filter-menu__option">
            <input
              type={multiple ? 'checkbox' : 'radio'}
              name={panelId}
              checked={selected.includes(option.value)}
              onChange={() => toggle(option.value)}
              // detail es 0 cuando el clic viene del teclado: ahí el menú sigue abierto.
              onClick={(event) => !multiple && event.detail > 0 && close()}
            />
            {option.label}
          </label>
        ))}
      </fieldset>
    </div>
  )
}
