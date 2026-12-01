import type { Regulation, ShiftInfo } from '../../game/types'
import { formatDate } from '../../game/date'
import paper from './Paper.module.css'
import styles from './PortRegulations.module.css'
import type { DragProps } from './useDeskDocuments'
import { Stamp } from './Stamp'
import type { Marks } from '../../data/tutorial'

interface PortRegulationsProps {
  shift: ShiftInfo
  regulations: Regulation[]
  drag: DragProps
  /** Tutorial: rules to mark with a highlighter. */
  marks?: Marks
}

const pad2 = (n: number) => String(n).padStart(2, '0')

export function PortRegulations({ shift, regulations, drag, marks = {} }: PortRegulationsProps) {
  return (
    <article {...drag} className={`${paper.paper} ${styles.regulations}`} aria-label="Port regulations" data-tutorial="regulations">
      <p className={paper.meta}>Ministry of Marine Affairs</p>
      <h2 className={paper.title}>Port Regulations</h2>

      <p className={styles.band}>
        Day {shift.day} &nbsp;/&nbsp; {formatDate(shift.date)} &nbsp;/&nbsp; Order {pad2(shift.order)}
      </p>

      {regulations.length === 0 && <p className={styles.ruleText}>No regulations in force today.</p>}

      <ol className={styles.rules}>
        {regulations.map((rule, i) => (
          <li key={rule.id} className={`${styles.rule} ${marks.rules?.includes(rule.id) ? paper.marker : ''}`}>
            <span className={styles.badge} aria-hidden="true">
              {pad2(i + 1)}
            </span>
            <div>
              <h3 className={styles.ruleTitle}>{rule.title}</h3>
              <p className={styles.ruleText}>{rule.description}</p>
              {rule.figure === 'official-stamp' && (
                <figure className={styles.figure}>
                  <Stamp kind="official" size={64} />
                  <figcaption>Official stamp: blue ink, round, Port of San Diego</figcaption>
                </figure>
              )}
            </div>
          </li>
        ))}
      </ol>

      <footer className={`${paper.footer} ${styles.footer}`}>
        <span>Reject if any requirement is not met.</span>
      </footer>
    </article>
  )
}
