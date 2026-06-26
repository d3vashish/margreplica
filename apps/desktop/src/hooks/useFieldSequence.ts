import { useCallback, useRef, useState } from 'react'

function isEnterKey(key: string): boolean {
  return key === 'Enter' || key === 'NumpadEnter' || key === 'Return'
}

export function useFieldSequence(fieldIds: string[], onLastEnter?: () => void) {
  const fieldIdsRef = useRef(fieldIds)
  fieldIdsRef.current = fieldIds
  const onLastEnterRef = useRef(onLastEnter)
  onLastEnterRef.current = onLastEnter
  const [trace, setTrace] = useState('')

  const cb = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    const key = e.key
    const id = e.currentTarget.id

    if (!isEnterKey(key) || e.shiftKey) {
      setTrace(`ignored: key="${key}"`)
      return
    }

    e.preventDefault()
    const ids = fieldIdsRef.current
    const idx = ids.indexOf(id)
    if (idx < 0) {
      setTrace(`id not in sequence: "${id}"`)
      return
    }

    if (idx < ids.length - 1) {
      const nextId = ids[idx + 1]
      const next = document.getElementById(nextId)
      if (!next) {
        setTrace(`next not found: "${nextId}"`)
        return
      }
      ;(next as HTMLInputElement).focus()
      setTrace(`focused: ${nextId}`)
    } else {
      setTrace(`last field, calling onLastEnter`)
      onLastEnterRef.current?.()
    }
  }, [])

  return { cb, trace }
}
