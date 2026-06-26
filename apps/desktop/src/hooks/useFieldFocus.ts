import { useCallback, useEffect, useState } from 'react'

export function useFieldFocus(fieldIds: string[], initialIdx = 0) {
  const [currentId, setCurrentId] = useState(fieldIds[initialIdx] ?? fieldIds[0])

  const advance = useCallback(() => {
    const idx = fieldIds.indexOf(currentId)
    if (idx >= 0 && idx < fieldIds.length - 1) {
      setCurrentId(fieldIds[idx + 1])
    }
  }, [currentId, fieldIds])

  useEffect(() => {
    document.getElementById(currentId)?.focus()
  }, [currentId])

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLElement>) => {
    const key = e.key
    if ((key === 'Enter' || key === 'NumpadEnter' || key === 'Return') && !e.shiftKey) {
      e.preventDefault()
      advance()
    }
  }, [advance])

  return { currentId, advance, setCurrentId, handleKeyDown }
}
