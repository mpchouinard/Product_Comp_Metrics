import { useState, useCallback } from 'react'
import axios from 'axios'
import { HistoryItem, SearchResult } from '../types'

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

export function useHistory() {
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [loadingHistory, setLoadingHistory] = useState(false)

  const fetchHistory = useCallback(async () => {
    setLoadingHistory(true)
    try {
      const { data } = await axios.get<HistoryItem[]>(`${API_BASE}/api/history`)
      setHistory(data)
    } catch {
      // silently fail — history is non-critical
    } finally {
      setLoadingHistory(false)
    }
  }, [])

  async function loadItem(id: number): Promise<SearchResult | null> {
    try {
      const { data } = await axios.get<SearchResult>(`${API_BASE}/api/history/${id}`)
      return data
    } catch {
      return null
    }
  }

  async function deleteItem(id: number) {
    try {
      await axios.delete(`${API_BASE}/api/history/${id}`)
      setHistory(prev => prev.filter(h => h.id !== id))
    } catch {
      // ignore
    }
  }

  async function clearAll() {
    try {
      await axios.delete(`${API_BASE}/api/history`)
      setHistory([])
    } catch {
      // ignore
    }
  }

  return { history, loadingHistory, fetchHistory, loadItem, deleteItem, clearAll }
}
