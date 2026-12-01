import type { Decision, Ship } from './types'
import { nextShip, type Progress } from './loop'
import type { Rng } from './random'
import { TUTORIALS, type TutorialStep } from '../data/tutorial'

/*
 * The guided tutorials (scripts in data/tutorial). Tutorial vessels are practice: deciding on them
 * earns no fees, costs no fines or biodiversity, and issues no tickets. A wrong call only shows the
 * step's hint, and the vessel stays at the booth until the player gets it right.
 */

/** The step shown now, or null if no tutorial is running. */
export function tutorialStep(p: Pick<Progress, 'shift' | 'tutorial'>): TutorialStep | null {
  if (!p.tutorial) return null
  return TUTORIALS[p.shift.day]?.[p.tutorial.step] ?? null
}

/** Steps in today's tutorial. */
export const tutorialLength = (day: number) => TUTORIALS[day]?.length ?? 0

function scriptedShip(step: TutorialStep, arrivalNo: number): Ship | null {
  if (!step.vessel) return null
  const docs = { report: { ...step.vessel.report, arrivalNo }, license: step.vessel.license }
  return { ...docs, actual: docs, lies: [], priorViolations: 0 }
}

/** Show step `index`, bringing in its scripted vessel. `arrive` is false when the current vessel was never seen. */
function showStep(p: Progress, index: number, arrive: boolean): Progress {
  const step = TUTORIALS[p.shift.day]![index]
  const tutorial = { step: index, misses: 0 }
  const arrivalNo = p.ship.report.arrivalNo + (arrive ? 1 : 0)
  const ship = scriptedShip(step, arrivalNo)
  if (!ship) return { ...p, tutorial }
  const shift = arrive ? { ...p.shift, vesselNumber: p.shift.vesselNumber + 1 } : p.shift
  return { ...p, tutorial, ship, shift, blacklist: listed(p.blacklist, step), inspected: [], viewing: null }
}

/** Today's blacklist with the step's vessel put on it (partway down) or kept off it. */
function listed(blacklist: string[], step: TutorialStep): string[] {
  const name = step.vessel!.report.vesselName
  const others = blacklist.filter((n) => n !== name)
  if (!step.vessel!.blacklisted) return others.length === blacklist.length ? blacklist : others
  const at = Math.floor(others.length / 2)
  return [...others.slice(0, at), name, ...others.slice(at)]
}

/**
 * Start today's tutorial, if the day has one, at the start of a shift. Its first vessel takes the
 * place of the day's first (still unseen) vessel.
 */
export function startTutorial(p: Progress): Progress {
  if (p.outcome || p.phase !== 'shift' || tutorialLength(p.shift.day) === 0) return p
  return showStep(p, 0, false)
}

/** End the tutorial: the shift is ready to play, with a real vessel at the booth. */
export function endTutorial(p: Progress, rand: Rng): Progress {
  if (!p.tutorial) return p
  const ended = { ...p, tutorial: null }
  // A scripted vessel still at the booth leaves; the day's real vessels start arriving.
  return isScripted(p) ? bringRealShip(ended, rand) : ended
}

/** True if the vessel at the booth came from the tutorial script (it carries the script's own license). */
function isScripted(p: Progress): boolean {
  return (TUTORIALS[p.shift.day] ?? []).some((s) => s.vessel?.license === p.ship.license)
}

function bringRealShip(p: Progress, rand: Rng): Progress {
  const shift = { ...p.shift, vesselNumber: p.shift.vesselNumber + 1 }
  const ship = nextShip(rand, p.ship.report.arrivalNo + 1, shift, p.regulations, p.biodiversity, p.blacklist)
  return { ...p, shift, ship, inspected: [], viewing: null }
}

/** Move past the current step: show the next one, or end the tutorial after the last. */
function advance(p: Progress, rand: Rng, vesselLeaves: boolean): Progress {
  const next = p.tutorial!.step + 1
  if (next >= tutorialLength(p.shift.day)) return endTutorial(p, rand)
  const step = TUTORIALS[p.shift.day]![next]
  // The decided vessel sails off. If the next step brings no scripted vessel, a real one takes its place.
  if (vesselLeaves && !step.vessel) return showStep(bringRealShip(p, rand), next, false)
  return showStep(p, next, vesselLeaves)
}

/** A call on the tutorial vessel at the booth: the right one moves on, a wrong one shows the hint. */
export function tutorialDecide(p: Progress, decision: Decision, rand: Rng): Progress {
  const step = tutorialStep(p)
  if (!step?.expect || !p.tutorial) return p
  if (decision !== step.expect) return { ...p, tutorial: { ...p.tutorial, misses: p.tutorial.misses + 1 } }
  return advance(p, rand, true)
}

/** Close a step that has no decision to make (its button). */
export function continueTutorial(p: Progress, rand: Rng): Progress {
  const step = tutorialStep(p)
  if (!step || step.expect) return p
  return advance(p, rand, false)
}
