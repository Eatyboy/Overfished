import type { TutorialStep } from '../../data/tutorial'
import styles from './TutorialCard.module.css'

interface TutorialCardProps {
  step: TutorialStep
  /** 0-based position of the step, and how many steps today's tutorial has. */
  index: number
  total: number
  /** Wrong calls on this step so far; after one, the hint shows. */
  misses: number
  onContinue: () => void
}

/**
 * A training card in the top strip. It doesn't block the desk: the player reads the papers and makes
 * the call with the real buttons. Steps with no call to make close with the card's own button.
 */
export function TutorialCard({ step, index, total, misses, onContinue }: TutorialCardProps) {
  return (
    <aside
      // Remount per step so the card pops in again and its button takes focus.
      key={index}
      className={`${styles.card} ${step.at === 'left' ? styles.left : styles.right}`}
      aria-labelledby="tutorial-title"
      aria-live="polite"
    >
      <p className={styles.meta}>
        Training &nbsp;/&nbsp; Step {index + 1} of {total}
      </p>
      <h2 id="tutorial-title" className={styles.title}>
        {step.title}
      </h2>
      <p className={styles.text}>{step.text}</p>

      {step.expect ? (
        misses > 0 && (
          // Keyed by the miss count so the hint shakes again on every wrong call.
          <p key={misses} className={styles.hint} role="alert">
            <b>Try again.</b> {step.hint}
          </p>
        )
      ) : (
        <footer className={styles.footer}>
          <button type="button" className={styles.button} onClick={onContinue} autoFocus>
            {step.button ?? 'Next'}
          </button>
        </footer>
      )}
    </aside>
  )
}
