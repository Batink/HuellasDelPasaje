/**
 * Descarga un archivo con el nombre indicado. Se baja primero porque el navegador ignora el atributo
 * `download` cuando el archivo está en otro servidor (como Strapi) y solo lo abriría.
 */
export async function downloadFile(url, fileName) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`El servidor respondió ${response.status}`)
  const objectUrl = URL.createObjectURL(await response.blob())
  const link = document.createElement('a')
  link.href = objectUrl
  link.download = fileName
  link.click()
  // Se libera después: algunos navegadores aún la están leyendo.
  setTimeout(() => URL.revokeObjectURL(objectUrl), 10_000)
}
