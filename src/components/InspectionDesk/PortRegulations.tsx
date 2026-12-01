import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import type { Regulation, ShiftInfo } from '../../game/types'
import { formatDate } from '../../game/date'
import paper from './Paper.module.css'
import styles from './PortRegulations.module.css'
import type { DragProps } from './useDeskDocuments'
import { Stamp } from './Stamp'
import type { Marks } from '../../data/tutorial'
import { paginate } from './paginate'

interface PortRegulationsProps {
  shift: ShiftInfo
  regulations: Regulation[]
  drag: DragProps
  /** Tutorial: rules to mark with a highlighter. The sheet turns to the page of the first one. */
  marks?: Marks
}

/** Rule ids on each page, for one set of regulations (identified by `key`). */
interface Pagination {
  key: string
  pages: string[][]
}

const pad2 = (n: number) => String(n).padStart(2, '0')

/** Split the rules into pages that fit the list, from where each rule is laid out (stage units). */
function pagesOf(list: HTMLElement): string[][] {
  const items = (Array.from(list.children) as HTMLElement[]).map((el) => ({
    id: el.dataset.rule!,
    top: el.offsetTop,
    height: el.offsetHeight,
  }))
  return paginate(items, list.clientHeight)
}

/** Keep a press on a page button from starting a drag of the whole sheet. */
const keepFromDrag = (e: PointerEvent) => e.stopPropagation()

export function PortRegulations({ shift, regulations, drag, marks = {} }: PortRegulationsProps) {
  const list = useRef<HTMLOListElement>(null)
  const key = regulations.map((r) => r.id).join()
  const [pagination, setPagination] = useState<Pagination | null>(null)
  const [page, setPage] = useState(0)

  // A new set of rules (a new day) is laid out in full once, measured, then split into pages.
  const pages = pagination?.key === key ? pagination.pages : null
  useLayoutEffect(() => {
    if (!pages && list.current) setPagination({ key, pages: pagesOf(list.current) })
  }, [pages, key])

  // The pixel font loads after the first layout and changes line heights, so measure again once it's in.
  const [fontsReady, setFontsReady] = useState(false)
  useEffect(() => {
    let live = true
    void document.fonts?.ready.then(() => live && setFontsReady(true))
    return () => {
      live = false
    }
  }, [])
  const [measuredWithFonts, setMeasuredWithFonts] = useState(false)
  if (fontsReady && !measuredWithFonts) {
    setMeasuredWithFonts(true)
    setPagination(null)
  }

  // Turn to the first page, or to the page of the rule a tutorial step points at.
  const target = marks.rules?.[0] ?? null
  const [shown, setShown] = useState<{ key: string; target: string | null; pages: string[][] | null }>({
    key,
    target,
    pages,
  })
  if (shown.key !== key || shown.target !== target || shown.pages !== pages) {
    setShown({ key, target, pages })
    const targetPage = pages && target ? pages.findIndex((p) => p.includes(target)) : -1
    if (targetPage >= 0) setPage(targetPage)
    else if (shown.key !== key) setPage(0)
  }

  const count = pages?.length ?? 1
  const current = Math.min(page, count - 1)
  const onPage = pages ? new Set(pages[current]) : null

  return (
    <article {...drag} className={`${paper.paper} ${styles.regulations}`} aria-label="Port regulations" data-tutorial="regulations">
      <p className={paper.meta}>Ministry of Marine Affairs</p>
      <h2 className={paper.title}>Port Regulations</h2>

      <p className={styles.band}>
        Day {shift.day} &nbsp;/&nbsp; {formatDate(shift.date)} &nbsp;/&nbsp; Order {pad2(shift.order)}
      </p>

      {regulations.length === 0 && <p className={styles.ruleText}>No regulations in force today.</p>}

      <ol ref={list} className={`${styles.rules} ${pages ? '' : styles.measuring}`}>
        {regulations.map((rule, i) =>
          onPage && !onPage.has(rule.id) ? null : (
            <li
              key={rule.id}
              data-rule={rule.id}
              className={`${styles.rule} ${marks.rules?.includes(rule.id) ? paper.marker : ''}`}
            >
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
          ),
        )}
      </ol>

      <footer className={`${paper.footer} ${styles.footer}`}>
        <span className={`${styles.pageNo} ${count > 1 ? '' : styles.single}`} aria-hidden={count <= 1}>
          Page {current + 1} of {count}
        </span>
      </footer>

      {/* Dog-eared corners turn the pages: bottom left back, bottom right on. Each shows only if there's a page that way. */}
      {current > 0 && (
        <button
          type="button"
          className={`${styles.ear} ${styles.earLeft}`}
          aria-label="Previous page"
          title="Previous page"
          onPointerDown={keepFromDrag}
          onClick={() => setPage(current - 1)}
        />
      )}
      {current < count - 1 && (
        <button
          type="button"
          className={`${styles.ear} ${styles.earRight}`}
          aria-label="Next page"
          title="Next page"
          onPointerDown={keepFromDrag}
          onClick={() => setPage(current + 1)}
        />
      )}
    </article>
  )
}
