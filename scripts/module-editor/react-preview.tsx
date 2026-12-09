// Dev editor only: renders the app's real undertone cards inside the editor's preview boxes.
import { createRoot, type Root } from 'react-dom/client'
import { UndertoneGrid } from '../../src/components/undertone-grid'
import type { UndertoneItem } from '../../src/lib/module-content'

const roots = new WeakMap<Element, Root>()

export function renderUndertones(el: Element, items: UndertoneItem[]) {
  let root = roots.get(el)
  if (!root) {
    root = createRoot(el)
    roots.set(el, root)
  }
  // A fresh key when the items change keeps the preview in step with the boxes.
  root.render(<UndertoneGrid key={JSON.stringify(items)} items={items} />)
}
