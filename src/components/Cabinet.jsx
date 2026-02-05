import './Cabinet.css'

export default function Cabinet({ open, onClose, detections, isDetecting }) {
  const byClass = detections.reduce((acc, d) => {
    if (!acc[d.class]) {
      acc[d.class] = { count: 0, maxScore: 0, colors: {} }
    }
    acc[d.class].count += 1
    acc[d.class].maxScore = Math.max(acc[d.class].maxScore, d.score)
    ;(d.colors || []).forEach((c) => {
      acc[d.class].colors[c] = (acc[d.class].colors[c] || 0) + 1
    })
    return acc
  }, {})

  const items = Object.entries(byClass).map(([className, { count, maxScore, colors }]) => {
    const colorList = Object.entries(colors)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([name]) => name)
    return {
      class: className,
      count,
      score: maxScore,
      colors: colorList,
    }
  }).sort((a, b) => b.count - a.count)

  return (
    <>
      <div
        className={`cabinet-backdrop ${open ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden
      />
      <aside
        className={`cabinet ${open ? 'open' : ''}`}
        role="dialog"
        aria-label="Detected objects"
      >
        <div className="cabinet-handle" onClick={onClose} aria-hidden />
        <div className="cabinet-header">
          <h2 className="cabinet-title">In the room</h2>
          <button
            type="button"
            className="cabinet-close"
            onClick={onClose}
            aria-label="Close cabinet"
          >
            ✕
          </button>
        </div>
        <div className="cabinet-body">
          {isDetecting && items.length === 0 && (
            <p className="cabinet-empty">Point the camera at the room. Detecting…</p>
          )}
          {!isDetecting && items.length === 0 && (
            <p className="cabinet-empty">No objects detected yet. Move the camera around.</p>
          )}
          <ul className="cabinet-list">
            {items.map(({ class: className, count, score, colors }) => (
              <li key={className} className="cabinet-item">
                <span className="cabinet-item-label">
                  This is a <strong>{formatLabel(className)}</strong>
                </span>
                {colors.length > 0 && (
                  <span className="cabinet-item-colors">
                    Color: {colors.join(', ')}
                  </span>
                )}
                <span className="cabinet-item-meta">
                  {count} {count === 1 ? 'item' : 'items'} · {Math.round(score * 100)}%
                </span>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </>
  )
}

function formatLabel(str) {
  return str.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}
