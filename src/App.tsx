import { useEffect, useState } from 'react'
import { applyTheme, getInitialTheme, subscribeToSystemTheme } from './lib/theme'

type SuggestItem = {
  branch: string
  commit: string
}

function CopyIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
      <path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z" />
    </svg>
  )
}

export default function App() {
  const apiBase = (import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:8000'
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [items, setItems] = useState<SuggestItem[]>([])
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    applyTheme(getInitialTheme())
    return subscribeToSystemTheme(applyTheme)
  }, [])

  async function submitSuggestion() {
    const cleanText = text.trim()
    if (loading || cleanText.length === 0) return

    setLoading(true)
    setItems([])
    setError(null)
    setCopiedKey(null)

    try {
      const response = await fetch(`${apiBase}/api/suggest`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: cleanText }),
      })

      if (!response.ok) {
        let message = `HTTP ${response.status}`
        try {
          const data = (await response.json()) as { detail?: string }
          if (data?.detail) message = data.detail
        } catch {
          const textBody = await response.text()
          if (textBody) message = textBody
        }
        throw new Error(message)
      }

      const data = (await response.json()) as SuggestItem[]
      setItems(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка запроса')
    } finally {
      setLoading(false)
    }
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    void submitSuggestion()
  }

  async function copyText(value: string, key: string) {
    try {
      await navigator.clipboard.writeText(value)
      setCopiedKey(key)
      setTimeout(() => setCopiedKey((current) => (current === key ? null : current)), 1200)
    } catch {
      setCopiedKey(null)
    }
  }

  return (
    <div className="min-h-screen bg-white text-black dark:bg-black dark:text-white">
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="w-full max-w-2xl">
          <form onSubmit={onSubmit} className="mt-10">
            {loading ? (
              <div className="flex h-40 items-center justify-center gap-3 text-black/45 dark:text-white/45">
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                <span className="text-2xl font-medium">Генерирую…</span>
              </div>
            ) : (
              <textarea
                className="h-40 w-full resize-none border-none bg-transparent p-4 text-center text-4xl font-semibold outline-none placeholder:text-black/35 dark:placeholder:text-white/35"
                placeholder="Что сделал?"
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    void submitSuggestion()
                  }
                }}
              />
            )}

          </form>

          {error ? <p className="mt-4 text-center text-sm text-red-600 dark:text-red-400">{error}</p> : null}

          {items.length > 0 ? (
            <div className="mt-8">
              <div className="grid grid-cols-3 overflow-hidden rounded-xl border border-black/10 bg-black/[0.02] dark:border-white/10 dark:bg-white/[0.02]">
                {items.map((item, index) => (
                  <div
                    key={`${item.branch}-${index}`}
                    className={`min-h-24 px-4 py-4 text-center text-sm text-black/75 dark:text-white/75 ${
                      index % 3 !== 2 ? 'border-r border-black/10 dark:border-white/10' : ''
                    } ${index < 6 ? 'border-b border-black/10 dark:border-white/10' : ''}`}
                  >
                    <div className="flex items-center justify-center gap-1">
                      <p className="font-mono text-sm">{item.branch}</p>
                      <button
                        type="button"
                        className="text-black/45 transition hover:text-black/80 dark:text-white/45 dark:hover:text-white/80"
                        onClick={() => void copyText(item.branch, `branch-${index}`)}
                        aria-label="Скопировать ветку"
                      >
                        <CopyIcon />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-center gap-1">
                      <p className="text-xs text-black/55 dark:text-white/55">{item.commit}</p>
                      <button
                        type="button"
                        className="text-black/45 transition hover:text-black/80 dark:text-white/45 dark:hover:text-white/80"
                        onClick={() => void copyText(item.commit, `commit-${index}`)}
                        aria-label="Скопировать коммит"
                      >
                        <CopyIcon />
                      </button>
                    </div>

                    {copiedKey === `branch-${index}` || copiedKey === `commit-${index}` ? (
                      <p className="mt-1 text-[10px] text-black/40 dark:text-white/40">Скопировано</p>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}
