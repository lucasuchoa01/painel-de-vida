import { useEffect, useState } from 'react'
import { addDoc, collection, deleteDoc, doc, onSnapshot, query, updateDoc, where, setDoc } from 'firebase/firestore'
import { db } from '../firebase'
import { useAuth } from '../context/AuthContext'

export type GoalStatus = 'ativa' | 'concluida' | 'pausada'
export type ProjectStatus = 'em_andamento' | 'concluido' | 'pausado'

export interface Goal {
  id: string; userId: string; title: string; area: string; description: string
  targetDate: string; status: GoalStatus; year?: number; createdAt: number; updatedAt: number
}
export interface LifeProject {
  id: string; userId: string; goalId: string; title: string; description: string
  targetDate: string; status: ProjectStatus; year?: number; createdAt: number; updatedAt: number
}
export interface AnnualPlan {
  id: string; userId: string; year: number; status: 'em_andamento' | 'encerrado'
  review?: string; lessons?: string; goalsSnapshot?: Goal[]; projectsSnapshot?: LifeProject[]
  createdAt: number; updatedAt: number; closedAt?: number
}

export function usePlanning() {
  const { user } = useAuth()
  const [goals, setGoals] = useState<Goal[]>([])
  const [projects, setProjects] = useState<LifeProject[]>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    if (!user) { setGoals([]); setProjects([]); setLoading(false); return }
    let goalsReady = false, projectsReady = false
    const finish = () => { if (goalsReady && projectsReady) setLoading(false) }
    setLoading(true)
    const unsubGoals = onSnapshot(query(collection(db, 'goals'), where('userId', '==', user.uid)), snap => {
      setGoals(snap.docs.map(d => ({ id: d.id, ...d.data() } as Goal)).sort((a,b) => b.createdAt-a.createdAt))
      goalsReady = true; finish()
    }, error => { console.error('Erro ao carregar metas:', error); goalsReady = true; finish() })
    const unsubProjects = onSnapshot(query(collection(db, 'projects'), where('userId', '==', user.uid)), snap => {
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
  const updateGoal = async (id: string, data: Partial<Pick<Goal,'title'|'area'|'description'|'targetDate'|'status'>>) =>
    updateDoc(doc(db, 'goals', id), { ...data, updatedAt: Date.now() })
  const deleteGoal = async (id: string) => {
    if (projects.some(project => project.goalId === id)) throw new Error('Mova ou exclua os projetos vinculados antes de excluir esta meta.')
    await deleteDoc(doc(db, 'goals', id))
  }
  const addProject = async (data: Omit<LifeProject, 'id'|'userId'|'createdAt'|'updatedAt'>) => {
    if (!user) return
    const now = Date.now()
    await addDoc(collection(db, 'projects'), { ...data, userId: user.uid, createdAt: now, updatedAt: now })
  }
  const updateProject = async (id: string, data: Partial<Pick<LifeProject,'goalId'|'title'|'description'|'targetDate'|'status'>>) =>
    updateDoc(doc(db, 'projects', id), { ...data, updatedAt: Date.now() })
  const deleteProject = async (id: string) => deleteDoc(doc(db, 'projects', id))
  return { goals, projects, loading, addGoal, updateGoal, deleteGoal, addProject, updateProject, deleteProject }
}

export function useAnnualPlans() {
  const { user } = useAuth()
  const [plans, setPlans] = useState<AnnualPlan[]>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    if (!user) { setPlans([]); setLoading(false); return }
    setLoading(true)
    return onSnapshot(query(collection(db, 'annual_plans'), where('userId', '==', user.uid)), snap => {
      setPlans(snap.docs.map(d => ({ id: d.id, ...d.data() } as AnnualPlan)).sort((a,b) => b.year-a.year))
      setLoading(false)
    }, error => { console.error('Erro ao carregar histórico:', error); setLoading(false) })
  }, [user])
  const createPlan = async (year: number) => {
    if (!user) return
    if (plans.some(p => p.year === year)) throw new Error('Já existe um planejamento para esse ano.')
    const now = Date.now()
    await addDoc(collection(db, 'annual_plans'), { userId: user.uid, year, status: 'em_andamento', createdAt: now, updatedAt: now })
  }
  const closePlan = async (plan: AnnualPlan, goals: Goal[], projects: LifeProject[], review: string, lessons: string) => {
    await updateDoc(doc(db, 'annual_plans', plan.id), {
      status: 'encerrado', review, lessons, goalsSnapshot: goals, projectsSnapshot: projects,
      closedAt: Date.now(), updatedAt: Date.now()
    })
  }
  return { plans, loading, createPlan, closePlan }
}

export interface QuarterlyPlan {
  id: string; userId: string; year: number; quarter: number;
  focus: string; goalIds: string[]; updatedAt: number; createdAt: number;
}
export function useQuarterlyPlans() {
  const { user } = useAuth()
  const [quarterlyPlans, setQuarterlyPlans] = useState<QuarterlyPlan[]>([])
  const [quarterlyLoading, setQuarterlyLoading] = useState(true)
  useEffect(() => {
    if (!user) { setQuarterlyPlans([]); setQuarterlyLoading(false); return }
    setQuarterlyLoading(true)
    return onSnapshot(query(collection(db, 'quarterly_plans'), where('userId', '==', user.uid)), snap => {
      setQuarterlyPlans(snap.docs.map(d => ({ id: d.id, ...d.data() } as QuarterlyPlan)))
      setQuarterlyLoading(false)
    }, error => { console.error('Erro ao carregar trimestres:', error); setQuarterlyLoading(false) })
  }, [user])
  const saveQuarterlyPlan = async (year: number, quarter: number, focus: string, goalIds: string[]) => {
    if (!user) return
    const id = user.uid + '_' + year + '_T' + quarter
    const existing = quarterlyPlans.find(p => p.year === year && p.quarter === quarter)
    const now = Date.now()
    await setDoc(doc(db, 'quarterly_plans', id), {
      userId: user.uid, year, quarter, focus, goalIds,
      createdAt: existing?.createdAt ?? now, updatedAt: now
    })
  }
  return { quarterlyPlans, quarterlyLoading, saveQuarterlyPlan }
}
