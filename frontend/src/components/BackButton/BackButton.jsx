import { useNavigate } from 'react-router-dom'
import ChevronIcon from '../icons/ChevronIcon.jsx'
import './BackButton.css'

/** "Volver": regresa a la página anterior del sitio o, si se entró directo a esta, a la portada. */
export default function BackButton() {
  const navigate = useNavigate()

  function goBack() {
    // idx lo guarda React Router: 0 significa que no hay una página anterior del sitio.
    if (window.history.state?.idx > 0) navigate(-1)
    else navigate('/')
  }

  return (
    <button type="button" className="back-button" onClick={goBack}>
      <ChevronIcon direction="left" />
      Volver
    </button>
  )
}
