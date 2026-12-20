import { useState, useEffect } from 'react'
import {
  collection, query, where, onSnapshot, addDoc, updateDoc, doc,
} from 'firebase/firestore'
import { db } from '../firebase'
import { Direction } from '../types'
import { useAuth } from '../context/AuthContext'

export function useDirection() {
  const { user } = useAuth()
  const [direction, setDirection] = useState<Direction | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!user) {
      setDirection(null)
      setLoading(false)
      setError(null)
      return
    }

    setLoading(true)
    setError(null)
    const q = query(collection(db, 'direction'), where('userId', '==', user.uid))
    const unsub = onSnapshot(q, (snap) => {
      const first = snap.docs[0]
      setDirection(first ? ({ id: first.id, ...first.data() } as Direction) : null)
      setLoading(false)
      setError(null)
    }, (err) => {
      console.error('Erro ao carregar direção:', err)
      setLoading(false)
      setError('Não foi possível carregar sua direção.')
    })

    return unsub
  }, [user])

  const saveDirection = async (data: {
    lifeDirection: string
    idealSelf: string
    weeklyFocus: string[]
    values: string[]
    currentIncome: string[]
    shouldIncome: string[]
  }) => {
    if (!user) return
    if (direction?.id) {
      await updateDoc(doc(db, 'direction', direction.id), {
        ...data,
        updatedAt: Date.now(),
      })
    } else {
      await addDoc(collection(db, 'direction'), {
        ...data,
        userId: user.uid,
        updatedAt: Date.now(),
      })
    }
  }

  return { direction, loading, error, saveDirection }
}
