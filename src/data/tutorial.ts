import { formatClock } from '../game/clock'
import type { CatchEntry, Decision, Documents, FishingLicense } from '../game/types'
import { ECONOMY } from './economy'
import { BIODIVERSITY, SHIFT_CLOCK } from './start'
import { RULES } from './regulations'
import { SPECIES_NAMES as S, ROD_AND_REEL } from './pools'

/*
 * Guided tutorials for the days that introduce a core mechanic. While one runs the shift clock is
 * stopped, and each step waits for the player to complete its task: make the right call on a scripted
 * vessel (a wrong call shows a hint and the vessel stays at the booth), or read the card and press its button.
 */

/** Parts of the desk a step can point at. */
export type TutorialTarget =
  | 'report'
  | 'license'
  | 'regulations'
  | 'blacklist'
  | 'accept'
  | 'reject'
  | 'biodiversity'
  | 'clock'

/** Lines inside the papers a tutorial step can mark with a highlighter. */
export interface Marks {
  /** The fishing region on the report. */
  region?: boolean
  /** The vessel name on the report and on the license. */
  names?: boolean
  /** The stamp on the license. */
  stamp?: boolean
  /** Catch rows on the report, by species. */
  catches?: string[]
  /** Rules on the regulations sheet, by id. */
  rules?: string[]
  /** Names on the Blacklist. */
  blacklist?: string[]
}

export interface TutorialStep {
  title: string
  text: string
  /** Parts of the desk left undimmed while the step is shown. */
  highlight: TutorialTarget[]
  /** Lines inside the papers to mark with a highlighter while the step is shown. */
  mark?: Marks
  /** More lines to mark after a wrong call, pointing at what the player missed. */
  hintMark?: Marks
  /** More parts to bring out after a wrong call, pointing at what the player missed. */
  hintHighlight?: TutorialTarget[]
  /** Which side of the top strip the card sits on, so it doesn't cover what it points at. */
  at: 'left' | 'right'
  /** A scripted vessel that arrives at the booth with this step. Steps without one keep the vessel there. */
  vessel?: Omit<Documents, 'report'> & {
    report: Omit<Documents['report'], 'arrivalNo'>
    /** Put the vessel's name on today's blacklist. Otherwise it is kept off the list. */
    blacklisted?: boolean
  }
  /** The task: the right call on the vessel at the booth. Without it, the step closes with its button. */
  expect?: Decision
  /** Shown after a wrong call, explaining what to look at. */
  hint?: string
  /** Label of the button that closes a step with no decision to make. */
  button?: string
}

const fish = (species: string, amount: number, sizeIn: number, gear: string): CatchEntry => ({
  species,
  amount,
  unit: 'fish',
  sizeIn,
  gear,
})

const license = (vesselName: string, licenseNumber: string, more: Partial<FishingLicense> = {}): FishingLicense => ({
  vesselName,
  licenseNumber,
  expires: { year: 2027, month: 8, day: 14 },
  permits: [],
  stamp: 'official',
  ...more,
})

const hour = (h: number) => formatClock(h * 60)
const realMinutes = SHIFT_CLOCK.realMs / 60_000

const DAY_1: TutorialStep[] = [
  {
    title: 'The rulebook',
    text:
      "This is your booth. This sheet contains the current port regulations. If a vessel breaks any rule on it, " +
      "reject them. By the way, you can drag the papers around if you'd like.",
    highlight: ['regulations'],
    at: 'right',
    button: 'Next',
    vessel: {
      report: {
        vesselName: 'The Lucky Heron',
        fishingRegion: 'Point Loma Kelp Beds',
        catches: [fish(S.yellowtail, 42, 31, ROD_AND_REEL), fish(S.skipjackTuna, 60, 24, 'Hook and Line')],
        bait: 'Squid',
      },
      license: license('The Lucky Heron', 'L-204817'),
    },
  },
  {
    title: 'Your first boat',
    text:
      "Here's the first boat's fishing report. It fished in Point Loma Kelp Beds, which is on the San Diego " +
      'waters list, and none of its catch is protected. Nothing wrong here, so you can Accept it. ' +
      `Every boat you let in brings the port $${ECONOMY.acceptRevenue} in fees.`,
    highlight: ['report', 'regulations', 'accept'],
    mark: { region: true, rules: [RULES.sanDiegoWaters.id] },
    at: 'right',
    expect: 'accept',
    hint:
      'Nothing on this report breaks a rule. Turn away a legal boat and the fishing industry files a complaint, ' +
      `which costs the port $${ECONOMY.wrongRejectFine}. Hit Accept.`,
  },
  {
    title: 'Turning one away',
    text:
      'This one fished around the Channel Islands. Find the San Diego waters rule and see if the Channel Islands ' +
      'are on the list. If a boat breaks even one rule, hit Reject.',
    highlight: ['report', 'regulations', 'reject'],
    mark: { region: true, rules: [RULES.sanDiegoWaters.id] },
    at: 'right',
    expect: 'reject',
    hint: "The Channel Islands aren't on the list of San Diego waters. Hit Reject.",
    vessel: {
      report: {
        vesselName: 'The Iron Gull',
        fishingRegion: 'Channel Islands',
        catches: [fish(S.yellowtail, 55, 29, 'Hook and Line')],
        bait: 'Anchovy',
      },
      license: license('The Iron Gull', 'L-559032'),
    },
  },
  {
    title: 'On your own',
    text: 'Your turn. Read every catch on the report, not just the first one.',
    highlight: ['report', 'regulations', 'accept', 'reject'],
    at: 'right',
    expect: 'reject',
    // Marked only after a miss: this step tests whether the player reads every catch.
    hintMark: { catches: [S.whiteShark], rules: [RULES.offLimits.id] },
    hint: "Third catch down is a white shark. That's a protected species. Hit Reject.",
    vessel: {
      report: {
        vesselName: 'The Quiet Current',
        fishingRegion: 'La Jolla Canyon',
        catches: [
          { species: S.sardine, amount: 2400, unit: 'lb', sizeIn: 7, gear: 'Purse Seine' },
          fish(S.yellowtail, 18, 33, ROD_AND_REEL),
          fish(S.whiteShark, 1, 142, 'Harpoon'),
        ],
        bait: 'Squid',
      },
      license: license('The Quiet Current', 'L-731446'),
    },
  },
  {
    title: 'Marine Biodiversity',
    text:
      `This bar tracks the health of the ocean and the overall biosphere integrity. Every illegal boat you let in hurts the marine biodiversity by ${BIODIVERSITY.wrongPenalty}%. ` +
      "You'll also get a ticket telling you what you missed. It doesn't come back by itself. " +
      `At 0%, the biosphere integrity reaches the point of no return, and it's game over.`,
    highlight: ['biodiversity'],
    at: 'left',
    button: 'Next',
  },
  {
    title: 'The clock',
    text:
      `A shift runs ${hour(SHIFT_CLOCK.startHour)} to ${hour(SHIFT_CLOCK.endHour)}, which is about ${realMinutes} ` +
      "minutes in real time. The clock won't start until you're ready. Get through as many boats as you can. " +
      `At ${hour(SHIFT_CLOCK.endHour)}, the day ends.`,
    highlight: ['clock'],
    at: 'right',
    button: 'Start shift',
  },
]

const DAY_2: TutorialStep[] = [
  {
    title: 'Document discrepancies',
    text:
      'New rule today. The boat named on the report has to be the same boat named on the license. ' +
      "If there's a discrepancy, it doesn't dock. Compare the two names.",
    highlight: ['report', 'license', 'accept', 'reject'],
    mark: { names: true },
    at: 'right',
    expect: 'reject',
    hint: 'The report says The Silver Petrel. The license says The Silver Pelican. Different boats. Hit Reject.',
    vessel: {
      report: {
        vesselName: 'The Silver Petrel',
        fishingRegion: 'San Diego Bay',
        catches: [fish(S.yellowtail, 36, 30, ROD_AND_REEL)],
        bait: 'Squid',
      },
      license: license('The Silver Pelican', 'L-618205'),
    },
  },
  {
    title: 'The stamp',
    text:
      "Licenses also need the Port Authority stamp. There's a picture of the real one on the rulebook. " +
      'Compare it with the stamp on this license.',
    highlight: ['license', 'regulations', 'accept', 'reject'],
    mark: { stamp: true, rules: [RULES.licenseStamp.id] },
    at: 'right',
    expect: 'reject',
    hint: "The real stamp is blue. This one's red, so it's fake. Hit Reject.",
    vessel: {
      report: {
        vesselName: 'The Golden Tide',
        fishingRegion: 'La Jolla Canyon',
        catches: [fish(S.skipjackTuna, 85, 22, 'Hook and Line')],
        bait: 'Anchovy',
      },
      license: license('The Golden Tide', 'L-340961', { stamp: 'wrong-ink' }),
    },
  },
  {
    title: 'Your call',
    text: 'Most boats are honest. Check the names, the stamp and the catch on this one, and make the call.',
    highlight: ['report', 'license', 'regulations', 'accept', 'reject'],
    at: 'right',
    expect: 'accept',
    hintMark: { names: true, stamp: true },
    hint:
      'The names match, the stamp is real and the catch is fine. ' +
      `Turning it away costs the port $${ECONOMY.wrongRejectFine}. Hit Accept.`,
    vessel: {
      report: {
        vesselName: 'The Northern Marlin',
        fishingRegion: 'Point Loma Kelp Beds',
        catches: [fish(S.yellowtail, 24, 32, 'Hook and Line'), fish(S.blueShark, 3, 70, 'Longline')],
        bait: 'Sardine',
      },
      license: license('The Northern Marlin', 'L-882713', { permits: ['HMS'] }),
    },
  },
  {
    title: 'Keep an eye out',
    text:
      "Some licenses won't have a stamp at all. The better fakes are harder to spot. Look for a different port " +
      'written around the edge, or a square stamp instead of a round one.',
    highlight: ['license', 'regulations'],
    mark: { rules: [RULES.licenseStamp.id] },
    at: 'right',
    button: 'Start shift',
  },
]

const DAY_3: TutorialStep[] = [
  {
    title: 'Your call',
    text: "Check this boat the same way you've been doing.",
    highlight: ['report', 'license', 'regulations', 'accept', 'reject'],
    hintHighlight: ['blacklist'],
    hintMark: { names: true, blacklist: ['The Crimson Albatross'] },
    at: 'right',
    expect: 'reject',
    hint:
      "The papers are fine, but The Crimson Albatross is on today's Blacklist of known offenders. Hit Reject.",
    vessel: {
      report: {
        vesselName: 'The Crimson Albatross',
        fishingRegion: 'San Diego Bay',
        catches: [fish(S.yellowtail, 40, 30, 'Hook and Line'), fish(S.skipjackTuna, 70, 26, 'Hook and Line')],
        bait: 'Squid',
      },
      license: license('The Crimson Albatross', 'L-457120'),
      blacklisted: true,
    },
  },
  {
    title: 'False negatives',
    text:
      'Some crews fish illegally and just leave it off the report. Their paperwork passes every rule, so if you ' +
      "only check the rulebook you'll let them in. That's a false negative. Right now the Blacklist is the only " +
      "way to catch them. It's a new list every day. Anyone on it gets rejected, even if their papers look perfect.",
    highlight: ['blacklist'],
    at: 'right',
    button: 'Start shift',
  },
]

/** Tutorials by game day. Days without one start straight away. */
export const TUTORIALS: Partial<Record<number, TutorialStep[]>> = {
  1: DAY_1,
  2: DAY_2,
  3: DAY_3,
}
