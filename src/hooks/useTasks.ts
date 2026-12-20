import { useState, useEffect } from 'react'
import { collection, query, where, orderBy, onSnapshot, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore'
import { db } from '../firebase'
import { Task, Priority, TaskImpact, SkipReason } from '../types'
import { useAuth } from '../context/AuthContext'
import { format, addDays } from 'date-fns'
import { ptBR } from 'date-fns/locale'
export function useTasks() {
 const {user}=useAuth(); const [tasks,setTasks]=useState<Task[]>([]); const [loading,setLoading]=useState(true)
 useEffect(()=>{if(!user){setTasks([]);setLoading(false);return}
 const q=query(collection(db,'tasks'),where('userId','==',user.uid),orderBy('createdAt','desc'))
 const unsub=onSnapshot(q,s=>{setTasks(s.docs.map(d=>({id:d.id,...d.data()} as Task)));setLoading(false)},e=>{console.error('Erro ao carregar tarefas:',e);setLoading(false)})
 return unsub},[user])
 const addTask=async(data:{title:string;description?:string;date:string;priority:Priority;impact:TaskImpact;notificationTime?:string;projectId?:string;projectTitle?:string})=>{
 if(!user)return;const now=Date.now();const clean:Record<string,unknown>={title:data.title,date:data.date,priority:data.priority,impact:data.impact}
 if(data.description!==undefined)clean.description=data.description;if(data.notificationTime!==undefined)clean.notificationTime=data.notificationTime
 if(data.projectId)clean.projectId=data.projectId;if(data.projectTitle)clean.projectTitle=data.projectTitle
 await addDoc(collection(db,'tasks'),{...clean,userId:user.uid,status:'pendente',createdAt:now,updatedAt:now})}
 const completeTask=async(id:string)=>updateDoc(doc(db,'tasks',id),{status:'concluida',updatedAt:Date.now()})
 const skipTask=async(id:string,reason:SkipReason)=>{const t=tasks.find(x=>x.id===id);if(!t)return;const next=format(addDays(new Date(t.date+'T12:00:00'),1),'yyyy-MM-dd');await updateDoc(doc(db,'tasks',id),{date:next,reason,updatedAt:Date.now()})}
 const updateTask=async(id:string,data:Partial<Task>)=>updateDoc(doc(db,'tasks',id),{...data,updatedAt:Date.now()})
 const deleteTask=async(id:string)=>deleteDoc(doc(db,'tasks',id))
 const today=format(new Date(),'yyyy-MM-dd'),pending=tasks.filter(t=>t.status==='pendente')
 const overdueTasks=pending.filter(t=>t.date<today),concluidasHoje=tasks.filter(t=>t.status==='concluida'&&t.date===today)
 const upcomingTasksByDate:{label:string;date:string;tasks:Task[]}[]=[]
 pending.filter(t=>t.date>=today).sort((a,b)=>a.date.localeCompare(b.date)).forEach(task=>{
 const group=upcomingTasksByDate.find(g=>g.date===task.date);if(group){group.tasks.push(task);return}
 let label=task.date===today?'Hoje':task.date===format(addDays(new Date(),1),'yyyy-MM-dd')?'Amanhã':format(new Date(task.date+'T12:00:00'),'EEEE, dd/MM',{locale:ptBR})
 if(label!=='Hoje'&&label!=='Amanhã')label=label.charAt(0).toUpperCase()+label.slice(1)
 upcomingTasksByDate.push({label,date:task.date,tasks:[task]})})
 return {tasks,todayTasks:pending.filter(t=>t.date===today),overdueTasks,concluidasHoje,upcomingTasksByDate,loading,addTask,completeTask,skipTask,updateTask,deleteTask}
}
