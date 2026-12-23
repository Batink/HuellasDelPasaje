// TODO: reemplazar por los submenús reales. Por ahora ninguna opción ejecuta acciones.
const placeholderOptions = [
  { id: 'categoria-1', label: 'Categoría 1' },
  { id: 'categoria-2', label: 'Categoría 2' },
  { id: 'categoria-3', label: 'Categoría 3' },
]

export const navMenus = [
  { id: 'archivos', label: 'Archivos', options: placeholderOptions },
  { id: 'fotografias', label: 'Fotografías', options: placeholderOptions },
  { id: 'flyers', label: 'Flyers', options: placeholderOptions },
  { id: 'material-musical', label: 'Material Musical', options: placeholderOptions },
  { id: 'revistas', label: 'Revistas', options: placeholderOptions },
]

// Los enlaces sin `href` aún no tienen página: el footer los muestra como texto.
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
    links: [
      { id: 'fotografias', label: 'Fotografías', href: '/#fotografias' },
      { id: 'flyers', label: 'Flyers', href: '/#flyers' },
      { id: 'material-musical', label: 'Material Musical', href: '/#material-musical' },
      { id: 'revistas', label: 'Revistas', href: '/#revistas' },
      { id: 'recortes-de-prensa', label: 'Recortes de prensa' },
    ],
  },
]
