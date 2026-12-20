import {useEffect,useState} from 'react'
import {doc,onSnapshot} from 'firebase/firestore'
import {db} from '../firebase'
import {useAuth} from '../context/AuthContext'

type DiaKey='seg'|'ter'|'qua'|'qui'|'sex'|'sab'|'dom'
interface RoutineBlock{id:string;inicio:string;fim:string;titulo:string}
const keys:DiaKey[]=['dom','seg','ter','qua','qui','sex','sab']
export function useTodayRoutine(){
 const{user}=useAuth()
 const[blocks,setBlocks]=useState<RoutineBlock[]>([])
 const[loading,setLoading]=useState(true)
 const[error,setError]=useState(false)
 useEffect(()=>{
  if(!user){setBlocks([]);setLoading(false);return}
  const ref=doc(db,'rotinas',user.uid)
  const unsub=onSnapshot(ref,snap=>{
   const dias=(snap.exists()?snap.data().dias:{}) as Partial<Record<DiaKey,RoutineBlock[]>>
   const day=keys[new Date().getDay()]
   setBlocks([...(dias?.[day]||[])].sort((a,b)=>a.inicio.localeCompare(b.inicio)))
   setLoading(false);setError(false)
  },err=>{console.error('Erro ao carregar rotina na Central:',err);setBlocks([]);setLoading(false);setError(true)})
  return unsub
 },[user])
 return{todayRoutine:blocks, routineLoading:loading, routineError:error}
}
