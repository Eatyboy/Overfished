import { useGameStore } from '../../store/gameStore'
import { INTRO } from '../../data/intro'
import styles from './Intro.module.css'

/**
 * The scene-setting text between the title screen and the first shift (text in data/intro).
 * Arrives through the usual fade from black, then the text and the Continue button fade in, in turn.
 */
export function Intro() {
  const startShift = useGameStore((s) => s.startShift)

  return (
    <main className={styles.screen}>
      <article className={styles.text} aria-labelledby="intro-title">
        <h1 id="intro-title" className={styles.title}>
          {INTRO.title}
        </h1>
        {INTRO.paragraphs.map((p, i) => (
          <p key={i} className={styles.paragraph}>
            {p}
          </p>
        ))}
      </article>

      <button type="button" className={styles.continue} onClick={startShift} autoFocus>
        {INTRO.continueLabel}
      </button>
    </main>
  )
}
