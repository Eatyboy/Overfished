import { describe, expect, it } from 'vitest'
import { newGame, skipToDay, type Progress } from './loop'
import { mulberry32 } from './random'
import { findIssues, regulationsForDay } from './regulations'
import { dateOfDay } from './date'
import { continueTutorial, endTutorial, startTutorial, tutorialDecide, tutorialStep } from './tutorial'
import { TUTORIALS, type TutorialStep } from '../data/tutorial'
import { BIODIVERSITY, START_DATE } from '../data/start'

const tutorialDays = Object.keys(TUTORIALS).map(Number)

/** Play a day's tutorial through, making every right call and pressing every button. */
function playThrough(p: Progress, rand = mulberry32(3)): Progress[] {
  const states = [p]
  for (let i = 0; i < 50 && p.tutorial; i++) {
    const step = tutorialStep(p)!
    p = step.expect ? tutorialDecide(p, step.expect, rand) : continueTutorial(p, rand)
    states.push(p)
  }
  return states
}

describe('tutorial scripts', () => {
  it.each(tutorialDays)('day %i: each task has the right answer under that day\'s rules', (day) => {
    const regulations = regulationsForDay(day)
    const ctx = { date: dateOfDay(START_DATE, day), biodiversity: BIODIVERSITY.start }
    let vessel: TutorialStep['vessel']
    for (const step of TUTORIALS[day]!) {
      vessel = step.vessel ?? vessel
      if (!step.expect) continue
      expect(vessel, step.title).toBeDefined()
      const issues = findIssues({ report: { ...vessel!.report, arrivalNo: 1 }, license: vessel!.license }, regulations, ctx)
      if (vessel!.blacklisted) {
        // Looks legal but isn't: clean paperwork, caught only by the blacklist.
        expect(issues, step.title).toEqual([])
        expect(step.expect, step.title).toBe('reject')
      } else {
        expect(issues.length === 0 ? 'accept' : 'reject', `${step.title}: ${issues.join(' ')}`).toBe(step.expect)
      }
      expect(step.hint).toBeTruthy()
    }
  })

  it.each(tutorialDays)('day %i: lights the decision buttons only when the player should press one', (day) => {
    for (const step of TUTORIALS[day]!) {
      const lit = step.highlight.filter((t) => t === 'accept' || t === 'reject')
      if (step.expect) expect(lit, step.title).toContain(step.expect)
      else expect(lit, step.title).toEqual([])
    }
  })

  it.each(tutorialDays)('day %i: marks only lines that are on the papers', (day) => {
    const ids = regulationsForDay(day).map((r) => r.id)
    let vessel: TutorialStep['vessel']
    for (const step of TUTORIALS[day]!) {
      vessel = step.vessel ?? vessel
      for (const marks of [step.mark, step.hintMark]) {
        for (const id of marks?.rules ?? []) expect(ids, step.title).toContain(id)
        for (const species of marks?.catches ?? []) {
          expect(vessel!.report.catches.map((c) => c.species), step.title).toContain(species)
        }
        for (const name of marks?.blacklist ?? []) {
          expect(vessel!.blacklisted && vessel!.report.vesselName, step.title).toBe(name)
        }
      }
    }
  })

  it('covers the accept/reject buttons, the rulebook, the timer, discrepancies, false negatives and biodiversity', () => {
    const steps = tutorialDays.flatMap((d) => TUTORIALS[d]!)
    const highlighted = new Set(steps.flatMap((s) => s.highlight))
    for (const target of ['accept', 'reject', 'regulations', 'clock', 'license', 'blacklist', 'biodiversity'] as const) {
      expect(highlighted).toContain(target)
    }
    const text = steps.map((s) => `${s.title} ${s.text}`).join(' ').toLowerCase()
    expect(text).toContain('false negative')
    expect(text).toContain('discrepanc')
  })
})

describe('tutorial', () => {
  it('starts on day 1 with the first scripted vessel at the booth', () => {
    const p = startTutorial(newGame(mulberry32(1)))
    expect(p.tutorial).toEqual({ step: 0, misses: 0 })
    expect(p.ship.report.vesselName).toBe(TUTORIALS[1]![0].vessel!.report.vesselName)
    expect(p.ship.report.arrivalNo).toBe(1)
    expect(p.shift.vesselNumber).toBe(1)
  })

  it('puts a blacklisted tutorial vessel on the blacklist, and keeps the others off it', () => {
    const rand = mulberry32(4)
    const states = playThrough(startTutorial(skipToDay(newGame(rand), 3, rand)), rand)
    expect(states[0].blacklist).toContain(TUTORIALS[3]![0].vessel!.report.vesselName)
    for (const s of states.filter((s) => s.tutorial)) {
      const vessel = TUTORIALS[3]!.find((step) => step.vessel?.license === s.ship.license)?.vessel
      if (vessel) expect(s.blacklist.includes(vessel.report.vesselName), vessel.report.vesselName).toBe(!!vessel.blacklisted)
    }
  })

  it('does not run on days without one', () => {
    const p = startTutorial(skipToDay(newGame(mulberry32(1)), 5, mulberry32(2)))
    expect(p.tutorial).toBeNull()
  })

  it('keeps the vessel at the booth and shows the hint after a wrong call, with no penalty', () => {
    const rand = mulberry32(1)
    let p = startTutorial(newGame(rand))
    p = continueTutorial(p, rand)
    const step = tutorialStep(p)!
    expect(step.expect).toBe('accept')
    const wrong = tutorialDecide(p, 'reject', rand)
    expect(wrong.tutorial).toEqual({ step: p.tutorial!.step, misses: 1 })
    expect(wrong.ship).toBe(p.ship)
    expect(wrong.money).toBe(p.money)
    expect(wrong.log).toBe(p.log)
    expect(wrong.ticket).toBeNull()
  })

  it('ignores the continue button on a step that needs a decision', () => {
    const rand = mulberry32(1)
    const p = continueTutorial(startTutorial(newGame(rand)), rand)
    expect(continueTutorial(p, rand)).toBe(p)
  })

  it.each(tutorialDays)('day %i: ends with a real vessel at the booth, and practice costs nothing', (day) => {
    const rand = mulberry32(5)
    const start = startTutorial(skipToDay(newGame(rand), day, rand))
    const states = playThrough(start)
    const end = states[states.length - 1]
    expect(end.tutorial).toBeNull()
    expect(states).toHaveLength(TUTORIALS[day]!.length + 1)
    expect(end.money).toBe(start.money)
    expect(end.biodiversity).toBe(start.biodiversity)
    expect(end.log).toEqual(start.log)
    expect(end.elapsedMs).toBe(0)
    const scripted = TUTORIALS[day]!.flatMap((s) => (s.vessel ? [s.vessel.report.vesselName] : []))
    expect(scripted).not.toContain(end.ship.report.vesselName)
    // Every vessel that came to the booth got its own arrival number.
    const arrivals = [...new Set(states.map((s) => s.ship.report.arrivalNo))]
    expect(arrivals).toEqual(arrivals.map((_, i) => start.ship.report.arrivalNo + i))
  })

  it('swaps a scripted vessel for a real one when skipped', () => {
    const rand = mulberry32(1)
    const p = endTutorial(startTutorial(newGame(rand)), rand)
    expect(p.tutorial).toBeNull()
    expect(p.ship.report.vesselName).not.toBe(TUTORIALS[1]![0].vessel!.report.vesselName)
  })
})
