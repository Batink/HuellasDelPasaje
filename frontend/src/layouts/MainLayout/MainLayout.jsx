import { useEffect } from 'react'
import { Outlet, useLocation, useNavigationType } from 'react-router-dom'
import SiteHeader from '../../components/SiteHeader/SiteHeader.jsx'
import SiteFooter from '../../components/SiteFooter/SiteFooter.jsx'

/** Al cambiar de página sube al inicio o, si la dirección trae un ancla (/#flyers), baja hasta ella. */
function useScrollOnNavigation() {
  const { pathname, hash } = useLocation()
  const navigationType = useNavigationType()

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else if (navigationType !== 'POP') window.scrollTo(0, 0)
    // Solo al cambiar de página o de ancla: los filtros de búsqueda no mueven la pantalla.
  }, [pathname, hash]) // oxlint-disable-line react/exhaustive-deps
}

export default function MainLayout() {
  useScrollOnNavigation()

  return (
    <>
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>
      <SiteHeader />
      <main id="contenido">
        <Outlet />
      </main>
      <SiteFooter />
    </>
  )
}
