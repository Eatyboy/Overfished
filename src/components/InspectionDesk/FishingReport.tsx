import type { FishingReport as FishingReportData } from '../../game/types'
import paper from './Paper.module.css'
import styles from './FishingReport.module.css'
import type { DragProps } from './useDeskDocuments'
import type { Marks } from '../../data/tutorial'

interface FishingReportProps {
  report: FishingReportData
  drag: DragProps
  /** Tutorial: lines to mark with a highlighter. */
  marks?: Marks
}

const pad3 = (n: number) => String(n).padStart(3, '0')

export function FishingReport({ report, drag, marks = {} }: FishingReportProps) {
  const marker = (on?: boolean) => (on ? paper.marker : undefined)

  return (
    <article {...drag} className={`${paper.paper} ${styles.report}`} aria-label="Fishing report" data-tutorial="report">
      <p className={paper.meta}>
        Port Authority &nbsp;/&nbsp; Arrival No. {pad3(report.arrivalNo)}
      </p>
      <h2 className={paper.title}>Fishing Report</h2>

      <section className={styles.section}>
        <p className={`${styles.value} ${styles.upper}`}>
          <span className={marker(marks.names)}>{report.vesselName}</span>
        </p>
        <p className={styles.detail}>
          <span className={marker(marks.region)}>Fished in: {report.fishingRegion}</span>
        </p>
      </section>

      <section className={styles.section}>
        <table className={styles.catch}>
          <thead>
            <tr>
              <th scope="col">Species</th>
              <th scope="col">Amount</th>
              <th scope="col">Min. size</th>
              <th scope="col">Gear</th>
            </tr>
          </thead>
          <tbody>
            {report.catches.map((c) => (
              <tr key={c.species} className={marker(marks.catches?.includes(c.species))}>
                <td>{c.species}</td>
                <td>
                  {c.amount.toLocaleString('en-US')} {c.unit}
                </td>
                <td>{c.sizeIn} in</td>
                <td>{c.gear}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className={`${styles.section} ${styles.last}`}>
        <h3 className={paper.label}>Bait Carried</h3>
        <p className={styles.value}>{report.bait ?? 'None'}</p>
      </section>
    </article>
  )
}
