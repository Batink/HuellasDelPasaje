import './PeriodRange.css'

/** Recuadro "Período": elige un rango de años con dos controles deslizantes. */
export default function PeriodRange({ min, max, from, to, onChange }) {
  const position = (year) => (year - min) / (max - min)

  return (
    <div
      className="period-range"
      role="group"
      aria-label="Período"
      style={{ '--from': position(from), '--to': position(to) }}
    >
      <div className="period-range__header" aria-hidden="true">
        <span>Período</span>
        <span className="period-range__value">
          {from} - {to}
        </span>
      </div>

      <div className="period-range__body">
        <span aria-hidden="true">{min}</span>
        <div className="period-range__slider">
          <output className="period-range__bubble period-range__bubble--from" aria-hidden="true">
            {from}
          </output>
          <input
            type="range"
            className="period-range__input"
            aria-label="Desde el año"
            min={min}
            max={max}
            value={from}
            // Si ambos coinciden cerca del final, este queda encima para poder devolverlo.
            style={{ zIndex: position(from) > 0.5 ? 2 : 1 }}
            onChange={(event) => onChange(Math.min(Number(event.target.value), to), to)}
          />
          <input
            type="range"
            className="period-range__input"
            aria-label="Hasta el año"
            min={min}
            max={max}
            value={to}
            style={{ zIndex: position(from) > 0.5 ? 1 : 2 }}
            onChange={(event) => onChange(from, Math.max(Number(event.target.value), from))}
          />
          <output className="period-range__bubble period-range__bubble--to" aria-hidden="true">
            {to}
          </output>
        </div>
        <span aria-hidden="true">{max}</span>
      </div>
    </div>
  )
}
