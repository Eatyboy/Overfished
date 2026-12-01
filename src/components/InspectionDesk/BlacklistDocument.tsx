import paper from './Paper.module.css'
import styles from './BlacklistDocument.module.css'
import type { DragProps } from './useDeskDocuments'
import type { Marks } from '../../data/tutorial'

interface BlacklistDocumentProps {
  /** Today's blacklisted vessel names. */
  names: string[]
  drag: DragProps
  /** Tutorial: names to mark with a highlighter. */
  marks?: Marks
}

/** A narrow slip of known offenders, issued daily from Day 3. */
export function BlacklistDocument({ names, drag, marks = {} }: BlacklistDocumentProps) {
  return (
    <article {...drag} className={`${paper.paper} ${styles.blacklist}`} aria-label="Blacklist" data-tutorial="blacklist">
      <p className={paper.meta}>Port Authority</p>
      <h2 className={`${paper.title} ${styles.title}`}>Blacklist</h2>

      <ul className={styles.names}>
        {names.map((name) => (
          <li key={name}>
            <span className={marks.blacklist?.includes(name) ? paper.marker : undefined}>{name}</span>
          </li>
        ))}
      </ul>

      <footer className={`${paper.footer} ${styles.footer}`}>
        <span>Reject on sight</span>
      </footer>
    </article>
  )
}
