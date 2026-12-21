import { useEffect, useState } from 'react'
import { addDoc, collection, deleteDoc, doc, onSnapshot, query, updateDoc, where } from 'firebase/firestore'
import { db } from '../firebase'
import { useAuth } from '../context/AuthContext'

export type GoalStatus = 'ativa' | 'concluida' | 'pausada'
export type ProjectStatus = 'futuro' | 'em_andamento' | 'concluido' | 'pausado'

export interface Goal {
  id: string
  userId: string
  title: string
  area: string
  description: string
  targetDate: string
  status: GoalStatus
  createdAt: number
  updatedAt: number
}

export interface LifeProject {
  id: string
  userId: string
  goalId?: string
  title: string
  description: string
  category?: string
  startDate?: string
  nextAction?: string
  nextActionDate?: string
  targetDate: string
  status: ProjectStatus
  createdAt: number
  updatedAt: number
  sortOrder?: number
}

export function usePlanning() {
  const { user } = useAuth()
  const [goals, setGoals] = useState<Goal[]>([])
  const [projects, setProjects] = useState<LifeProject[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setGoals([])
      setProjects([])
      setLoading(false)
      return
    }
    let goalsReady = false
    let projectsReady = false
    const finish = () => { if (goalsReady && projectsReady) setLoading(false) }
    const goalsQuery = query(collection(db, 'goals'), where('userId', '==', user.uid))
    const projectsQuery = query(collection(db, 'projects'), where('userId', '==', user.uid))
    const unsubGoals = onSnapshot(goalsQuery, snap => {
      setGoals(snap.docs.map(d => ({ id: d.id, ...d.data() } as Goal)).sort((a,b) => (a.sortOrder ?? b.sortOrder ?? 0) - (b.sortOrder ?? a.sortOrder ?? 0) || b.createdAt-a.createdAt))
      goalsReady = true; finish()
    }, error => { console.error('Erro ao carregar metas:', error); goalsReady = true; finish() })
    const unsubProjects = onSnapshot(projectsQuery, snap => {
      setProjects(snap.docs.map(d => ({ id: d.id, ...d.data() } as LifeProject)).sort((a,b) => b.createdAt-a.createdAt))
      projectsReady = true; finish()
    }, error => { console.error('Erro ao carregar projetos:', error); projectsReady = true; finish() })
    return () => { unsubGoals(); unsubProjects() }
  }, [user])

  const addGoal = async (data: Omit<Goal, 'id'|'userId'|'createdAt'|'updatedAt'>) => {
    if (!user) return
    const now = Date.now()
    await addDoc(collection(db, 'goals'), { ...data, userId: user.uid, createdAt: now, updatedAt: now })
  }
  const updateGoal = async (id: string, data: Partial<Pick<Goal,'title'|'area'|'description'|'targetDate'|'status'|'sortOrder'>>) =>
    updateDoc(doc(db, 'goals', id), { ...data, updatedAt: Date.now() })
  const deleteGoal = async (id: string) => {
    if (projects.some(project => project.goalId === id)) throw new Error('Mova ou exclua os projetos vinculados antes de excluir esta meta.')
    await deleteDoc(doc(db, 'goals', id))
  }
  const addProject = async (data: Omit<LifeProject, 'id'|'userId'|'createdAt'|'updatedAt'>) => {
    if (!user) return
    const now = Date.now()
    const ref = await addDoc(collection(db, 'projects'), { ...data, userId: user.uid, createdAt: now, updatedAt: now })
    return ref.id
  }
  const updateProject = async (id: string, data: Partial<Pick<LifeProject,'goalId'|'title'|'description'|'category'|'startDate'|'nextAction'|'nextActionDate'|'targetDate'|'status'|'sortOrder'>>) =>
    updateDoc(doc(db, 'projects', id), { ...data, updatedAt: Date.now() })
  const deleteProject = async (id: string) => deleteDoc(doc(db, 'projects', id))

  return { goals, projects, loading, addGoal, updateGoal, deleteGoal, addProject, updateProject, deleteProject }
}
