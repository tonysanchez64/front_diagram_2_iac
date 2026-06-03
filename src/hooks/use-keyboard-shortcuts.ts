import { useEffect } from 'react'

interface ShortcutMap {
  [key: string]: () => void
}

function isEditingText(target: EventTarget | null): boolean {
  if (!target || !(target instanceof HTMLElement)) return false
  const tag = target.tagName.toLowerCase()
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return true
  if (target.isContentEditable) return true
  return false
}

export function useKeyboardShortcuts(shortcuts: ShortcutMap, enabled = true) {
  useEffect(() => {
    if (!enabled) return

    function handleKeyDown(e: KeyboardEvent) {
      const meta = e.metaKey || e.ctrlKey
      const shift = e.shiftKey

      let combo = ''
      if (meta) combo += 'mod+'
      if (shift) combo += 'shift+'
      combo += e.key.toLowerCase()

      const handler = shortcuts[combo]
      if (!handler) return

      // Allow delete/backspace shortcuts only when not typing in an input
      const destructiveKeys = ['backspace', 'delete']
      if (destructiveKeys.includes(e.key.toLowerCase()) && !meta && isEditingText(e.target)) {
        return
      }

      e.preventDefault()
      handler()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [shortcuts, enabled])
}
