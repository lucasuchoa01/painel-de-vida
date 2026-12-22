import {useEffect,useState} from 'react'
import { Link } from 'react-router-dom'
import {format} from 'date-fns'
import {useTasks} from '../hooks/useTasks'
import {useDirection} from '../hooks/useDirection'
import {usePlanning} from '../hooks/usePlanning'
import TaskList from '../components/TaskList'
import QuickAdd from '../components/QuickAdd'
export default function Hoje(){
 const{tasks,overdueTasks,concluidasHoje,upcomingTasksByDate,addTask,completeTask,skipTask,deleteTask,updateTask}=useTasks()
 const{direction}=useDirection(),{projects,goals}=usePlanning()
 const[now,setNow]=useState(new Date())
 useEffect(()=>{const timer=window.setInterval(()=>setNow(new Date()),60000);return()=>window.clearInterval(timer)},[])
 const[showAdd,setShowAdd]=useState(false),[showDone,setShowDone]=useState(false),[selectedProjectId,setSelectedProjectId]=useState('')
 const total=upcomingTasksByDate.reduce((n,g)=>n+g.tasks.length,0),active=projects.filter(p=>p.status==='em_andamento'),completedTasks=tasks.filter(t=>t.status==='concluida').sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0))
 const openTask=(projectId='')=>{setSelectedProjectId(projectId);setShowAdd(true)}
 return <div className="page"><div style={{display:'grid',gap:20}}>

 {overdueTasks.length>0&&<div style={{background:'var(--red-dim)',border:'1px solid rgba(224,82,82,.25)',borderRadius:'var(--radius)',padding:'14px 18px'}}><div style={{fontSize:'.75rem',color:'var(--red)',marginBottom:8}}>⚠ TAREFAS ATRASADAS — {overdueTasks.length}</div><TaskList tasks={overdueTasks} onComplete={completeTask} onSkip={skipTask} onDelete={deleteTask}/></div>}
 <div className="grid-2"><div className="card"><div className="section-header"><div className="section-title">◈ Próximas tarefas <span className="section-count">{total}</span></div><button className="btn btn-primary btn-sm" onClick={()=>openTask()}>+ Nova</button></div>{upcomingTasksByDate.length===0&&<div className="empty">Nenhuma tarefa pendente.</div>}{upcomingTasksByDate.map(g=><div key={g.date} style={{marginBottom:16}}><div style={{fontSize:'.72rem',color:g.label==='Hoje'?'var(--amber)':'var(--text-3)',marginBottom:6}}>{g.label.toUpperCase()}</div><TaskList tasks={g.tasks} onComplete={completeTask} onSkip={skipTask} onDelete={deleteTask}/></div>)}</div>
 </div>
 <section className="card"><div className="section-header"><div><div className="section-title">✓ Histórico de tarefas concluídas</div><p style={{fontSize:'.75rem',color:'var(--text-3)',marginTop:4}}>Tarefas finalizadas, inclusive as que tinham data futura.</p></div><span className="section-count">{completedTasks.length}</span></div>{completedTasks.length===0?<p className="empty">Nenhuma tarefa concluída ainda.</p>:<div style={{display:'grid',gap:8}}>{completedTasks.map(t=><div key={t.id} style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:8,padding:'8px 0',borderTop:'1px solid var(--border)'}}><div style={{minWidth:0}}><div style={{textDecoration:'line-through',opacity:.7,fontSize:'.84rem'}}>{t.title}</div><small style={{color:'var(--text-3)',fontSize:'.7rem'}}>Data prevista: {format(new Date(t.date+'T12:00:00'),'dd/MM/yyyy')} · Concluída</small></div><button className="btn btn-ghost btn-sm" onClick={()=>updateTask(t.id,{status:'pendente'})}>Reabrir</button></div>)}</div>}</section>
 {active.length>0&&<section className="card"><div className="section-header"><div><div className="section-title">Projetos em andamento</div><p style={{fontSize:'.75rem',color:'var(--text-3)',marginTop:5}}>Transforme seus projetos em próximas ações.</p></div></div><div style={{display:'grid',gap:10}}>{active.map(p=>{const goal=goals.find(g=>g.id===p.goalId),count=tasks.filter(t=>t.projectId===p.id&&t.status==='pendente').length;return <div key={p.id} style={{padding:12,borderRadius:8,background:'var(--bg-3)',border:'1px solid var(--border)'}}><div style={{display:'flex',justifyContent:'space-between',gap:10,alignItems:'center',flexWrap:'wrap'}}><div><strong style={{fontSize:'.88rem'}}>{p.title}</strong><p style={{fontSize:'.72rem',color:'var(--text-3)',marginTop:4}}>{goal?.title||'Projeto pessoal'} · {count} tarefa(s) pendente(s)</p></div><button className="btn btn-ghost btn-sm" onClick={()=>openTask(p.id)}>+ Tarefa</button></div></div>})}</div></section>}
 {direction?.values?.length>0&&<div className="card"><div className="section-title" style={{marginBottom:12}}>⚡ Lembretes fixos</div><div style={{display:'flex',flexWrap:'wrap',gap:8}}>{direction.values.map((v,i)=><span key={i} className="tag">{v}</span>)}</div></div>}</div><button onClick={()=>openTask()} style={{position:'fixed',bottom:28,right:28,width:52,height:52,borderRadius:'50%',background:'var(--amber)',color:'#100b1c',fontSize:'1.5rem',fontWeight:700,zIndex:50}}>+</button>{showAdd&&<QuickAdd onAdd={addTask} onClose={()=>setShowAdd(false)} projects={active} initialProjectId={selectedProjectId}/>}</div>
}
