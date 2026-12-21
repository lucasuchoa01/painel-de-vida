import { useEffect, useState } from 'react'
import { addDoc, collection, deleteDoc, doc, onSnapshot, query, updateDoc, where } from 'firebase/firestore'
import { db } from '../firebase'
import { useAuth } from '../context/AuthContext'

export type IncomeStatus = 'ativa' | 'em_desenvolvimento' | 'em_avaliacao' | 'pausada'
export type IncomeKind = 'recorrente' | 'variavel' | 'eventual'
export interface IncomeSource {
  id: string
  userId: string
  name: string
  category: string
  description: string
  status: IncomeStatus
  kind: IncomeKind
  actualMonthly?: number
  potentialMonthly?: number
  nextAction?: string
  notes?: string
  createdAt: number
  updatedAt: number
}

export function useIncomeSources() {
  const { user } = useAuth()
  const [sources, setSources] = useState<IncomeSource[]>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    if (!user) { setSources([]); setLoading(false); return }
    const q = query(collection(db, 'income_sources'), where('userId', '==', user.uid))
    return onSnapshot(q, snap => {
      setSources(snap.docs.map(d => ({ id: d.id, ...d.data() } as IncomeSource)).sort((a, b) => b.updatedAt - a.updatedAt))
      setLoading(false)
    }, error => { console.error('Erro ao carregar fontes de renda:', error); setLoading(false) })
  }, [user])

  const addSource = async (data: Omit<IncomeSource, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => {
    if (!user) throw new Error('Usuário não autenticado')
    const now = Date.now()
    // Firestore não aceita propriedades com valor undefined.
    const cleanData = Object.fromEntries(Object.entries(data).filter(([, value]) => value !== undefined))
    await addDoc(collection(db, 'income_sources'), { ...cleanData, userId: user.uid, createdAt: now, updatedAt: now })
  }
  const updateSource = async (id: string, data: Partial<Omit<IncomeSource, 'id' | 'userId' | 'createdAt'>>) =>
    updateDoc(doc(db, 'income_sources', id), { ...data, updatedAt: Date.now() })
  const deleteSource = async (id: string) => deleteDoc(doc(db, 'income_sources', id))
  return { sources, loading, addSource, updateSource, deleteSource }
}
