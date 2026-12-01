import { useGameStore } from '../../store/gameStore'
import { HarborScene } from './HarborScene'
import styles from './TitleScreen.module.css'

export function TitleScreen() {
  const showIntro = useGameStore((s) => s.showIntro)

  return (
    <main className={styles.screen}>
      <HarborScene />

      <p className={styles.eyebrow}>Group 8 · SYN 100</p>
      <h1 className={styles.title}>Overfished</h1>

      <button type="button" className={styles.start} onClick={showIntro}>
        Start
      </button>

      <p className={styles.footer}>
        Overfished <span aria-hidden="true">·</span> Vol. 01
      </p>
    </main>
  )
}
