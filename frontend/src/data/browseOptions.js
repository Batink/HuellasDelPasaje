// Período que cubre el archivo.
export const FIRST_YEAR = 1984
export const LAST_YEAR = 2008

// La primera opción es la de por defecto.
export const SORT_OPTIONS = [
  { value: 'antiguos', label: 'Antiguos primero' },
  { value: 'recientes', label: 'Recientes primero' },
]

// Líneas del ícono y tarjetas por página (tres filas completas a 1440 px). Por defecto, la compacta.
export const VIEWS = [
  { id: 'grande', label: 'Tarjetas grandes', lines: [18], pageSize: 12 },
  { id: 'compacta', label: 'Tarjetas pequeñas', lines: [12.5, 23.5], pageSize: 18 },
]
