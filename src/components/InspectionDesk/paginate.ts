/** A laid-out item to paginate: its id, and its top edge and height in the same units as the page. */
export interface Measured {
  id: string
  top: number
  height: number
}

/**
 * Split items into pages of at most `pageHeight`, in order, keeping the gaps between them as laid out.
 * An item taller than a page gets a page of its own.
 */
export function paginate(items: readonly Measured[], pageHeight: number): string[][] {
  const pages: string[][] = []
  let page: string[] = []
  let top = 0
  for (const item of items) {
    if (page.length > 0 && item.top + item.height - top > pageHeight) {
      pages.push(page)
      page = []
    }
    if (page.length === 0) top = item.top
    page.push(item.id)
  }
  if (page.length > 0) pages.push(page)
  return pages
}
