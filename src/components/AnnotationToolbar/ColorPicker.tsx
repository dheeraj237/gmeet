import styles from './AnnotationToolbar.module.css'

const PRESET_COLORS = ['#ff0000', '#ff6600', '#ffcc00', '#00cc00', '#0066ff', '#6600cc', '#000000', '#ffffff']

interface ColorPickerProps {
  color: string
  onChange: (color: string) => void
}

export function ColorPicker({ color, onChange }: ColorPickerProps) {
  return (
    <div className={styles.colorPicker}>
      {PRESET_COLORS.map((c) => (
        <button
          key={c}
          className={`${styles.colorSwatch} ${c === color ? styles.colorSwatchActive : ''}`}
          style={{ backgroundColor: c, border: c === '#ffffff' ? '1px solid #ccc' : undefined }}
          onClick={() => onChange(c)}
          title={c}
          aria-label={`Color ${c}`}
        />
      ))}
      <input
        type="color"
        className={styles.colorInput}
        value={color}
        onChange={(e) => onChange(e.target.value)}
        title="Custom color"
      />
    </div>
  )
}
