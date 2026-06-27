import styles from './AnnotationToolbar.module.css'

interface PenWidthSliderProps {
  width: number
  onChange: (width: number) => void
}

export function PenWidthSlider({ width, onChange }: PenWidthSliderProps) {
  return (
    <div className={styles.widthSlider}>
      <span className={styles.widthPreview} style={{ width: width * 2, height: width * 2 }} />
      <input
        type="range"
        min={1}
        max={20}
        value={width}
        onChange={(e) => onChange(Number(e.target.value))}
        className={styles.slider}
        title={`Pen width: ${width}px`}
      />
    </div>
  )
}
