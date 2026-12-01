import { describe, expect, it } from 'vitest'
import { paginate, type Measured } from './paginate'

/** Items of the given heights stacked with a 10px gap, starting at `start`. */
function stack(heights: number[], start = 100): Measured[] {
  let top = start
  return heights.map((height, i) => {
    const item = { id: `r${i}`, top, height }
    top += height + 10
    return item
  })
}

describe('paginate', () => {
  it('keeps everything on one page when it fits', () => {
    expect(paginate(stack([40, 40, 40]), 140)).toEqual([['r0', 'r1', 'r2']])
  })

  it('starts a new page at the first item that would overflow', () => {
    // r0 100–140, r1 150–190, r2 200–240: 140 tall from the top, more than 130.
    expect(paginate(stack([40, 40, 40]), 130)).toEqual([['r0', 'r1'], ['r2']])
  })

  it('measures each page from its own first item', () => {
    expect(paginate(stack([40, 40, 40, 40, 40]), 90)).toEqual([['r0', 'r1'], ['r2', 'r3'], ['r4']])
  })

  it('gives an item taller than a page a page of its own', () => {
    expect(paginate(stack([40, 200, 40]), 100)).toEqual([['r0'], ['r1'], ['r2']])
  })

  it('has no pages for no items', () => {
    expect(paginate([], 100)).toEqual([])
  })
})
