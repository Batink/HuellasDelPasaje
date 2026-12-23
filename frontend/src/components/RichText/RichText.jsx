/** Muestra un texto plano donde los tramos entre **dobles asteriscos** van en negrita. */
export default function RichText({ text }) {
  return text
    .split('**')
    .map((part, index) => (index % 2 === 1 ? <strong key={index}>{part}</strong> : part))
}
