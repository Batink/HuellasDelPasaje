// Los enlaces sin `href` aún no tienen página: la navbar los muestra como botones sin acción
// y el footer como texto.
export const navItems = [
  { id: 'busqueda-avanzada', label: 'Búsqueda avanzada', href: '/busqueda-avanzada' },
  { id: 'fotografias', label: 'Fotografías', href: '/#fotografias' },
  { id: 'flyers', label: 'Flyers', href: '/#flyers' },
  { id: 'material-musical', label: 'Material Musical', href: '/#material-musical' },
  { id: 'revistas', label: 'Revistas', href: '/#revistas' },
  { id: 'recortes-de-prensa', label: 'Recortes de prensa', href: '/#recortes-de-prensa' },
]

export const footerColumns = [
  {
    id: 'hdlp',
    title: 'HDLP',
    links: [
      { id: 'sobre-nosotros', label: 'Sobre nosotros' },
      { id: 'preguntas-frecuentes', label: 'Preguntas frecuentes' },
    ],
  },
  {
    id: 'archivos',
    title: 'Archivos',
    links: navItems.filter((item) => item.id !== 'busqueda-avanzada'),
  },
]
