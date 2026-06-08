import { useState } from 'react'
import axios from 'axios'
import { SearchResult, Precision } from '../types'

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

export function useSearch() {
  const [result, setResult] = useState<SearchResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function search(keyword: string, precision: Precision): Promise<SearchResult | null> {
    if (!keyword.trim()) return null
    setLoading(true)
    setError(null)
    try {
      const { data } = await axios.post<SearchResult>(`${API_BASE}/api/search`, {
        keyword: keyword.trim(),
        precision,
      })
      setResult(data)
      return data
    } catch (err) {
      const msg = axios.isAxiosError(err)
        ? err.response?.data?.detail ?? err.message
        : 'Unexpected error'
      setError(msg)
      return null
    } finally {
      setLoading(false)
    }
  }

  return { result, loading, error, search, setResult }
}
