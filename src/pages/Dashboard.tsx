import {Link} from 'react-router-dom'
import {format} from 'date-fns'
import {ptBR} from 'date-fns/locale'
import {useTasks} from '../hooks/useTasks'
import {usePlanning} from '../hooks/usePlanning'
import {useDirection} from '../hooks/useDirection'
import {useTodayRoutine} from '../hooks/useTodayRoutine'

const shortcuts=[
 {to:'/planejamento',icon:'◎',title:'Planejamento de vida',desc:'Objetivos, prioridades e direção'},
 {to:'/rotina',icon:'◷',title:'Minha rotina',desc:'Organize horários e compromissos'},
 {to:'/evolucao',icon:'↗',title:'Evolução',desc:'Acompanhe registros e progresso'},
 {to:'/fim-de-semana',icon:'✦',title:'Experiências',desc:'Ideias e planos para aproveitar o tempo'},
]
export default function Dashboard(){
 const{tasks,todayTasks,overdueTasks,concluidasHoje,loading:tasksLoading}=useTasks()
 const{goals,projects,loading:planningLoading}=usePlanning()
 const{direction}=useDirection()
 const{todayRoutine,routineLoading,routineError}=useTodayRoutine()
 const today=format(new Date(),"EEEE, d 'de' MMMM",{locale:ptBR})
 const pending=tasks.filter(t=>t.status==='pendente').length
 const activeGoals=goals.filter(g=>g.status==='ativa')
 const activeProjects=projects.filter(p=>p.status==='em_andamento')
 const completedGoals=goals.filter(g=>g.status==='concluida').length
 const loading=tasksLoading||planningLoading
 const priorities=activeGoals.slice(0,3)
 return <div className="page page-wide fade-in dashboard">
  <div className="dashboard-topline"><span className="eyebrow">SUA CENTRAL DE COMANDO</span><span className="today-date">{today}</span></div>
  <section className="welcome"><div><p className="eyebrow">UM DIA DE CADA VEZ. UMA VIDA COM DIREÇÃO.</p><h1>Bom te ver por aqui.</h1><p className="welcome-copy">Organize o presente, acompanhe sua evolução e mantenha seus objetivos em movimento.</p></div><Link className="btn btn-primary" to="/planejamento">Ver meu planejamento <span>↗</span></Link></section>
  <section className="stats-grid" aria-label="Resumo de tarefas e planejamento">
   <article className="stat-card"><span className="stat-label">Tarefas de hoje</span><strong>{loading?'—':todayTasks.length}</strong><small>pendentes para hoje</small></article>
   <article className="stat-card"><span className="stat-label">Concluídas hoje</span><strong className="stat-green">{loading?'—':concluidasHoje.length}</strong><small>passos realizados</small></article>
   <article className="stat-card"><span className="stat-label">Atrasadas</span><strong className={overdueTasks.length?'stat-red':''}>{loading?'—':overdueTasks.length}</strong><small>precisam de atenção</small></article>
   <article className="stat-card"><span className="stat-label">Metas ativas</span><strong>{loading?'—':activeGoals.length}</strong><small>{completedGoals} concluídas</small></article>
  </section>
  <section className="dashboard-section"><div className="section-heading"><div><span className="eyebrow">COMECE POR AQUI</span><h2>Seu espaço de vida</h2></div><Link to="/hoje">Abrir tarefas diárias ↗</Link></div><div className="shortcut-grid">{shortcuts.map(item=><Link className="shortcut-card" to={item.to} key={item.to}><span className="shortcut-icon">{item.icon}</span><span className="shortcut-title">{item.title}</span><span className="shortcut-desc">{item.desc}</span><span className="shortcut-arrow">↗</span></Link>)}</div></section>
  <section className="dashboard-section"><div className="section-heading"><div><span className="eyebrow">ORGANIZAÇÃO DO DIA</span><h2>Minha rotina de hoje</h2></div><Link to="/rotina">Editar rotina ↗</Link></div><div className="card">{routineLoading?<p>Carregando rotina…</p>:routineError?<p>Não foi possível carregar sua rotina agora.</p>:todayRoutine.length===0?<p className="planning-footnote">Nenhum bloco cadastrado para hoje. Você pode organizar seus horários na Rotina.</p>:<div style={{display:'grid',gap:8}}>{todayRoutine.map(block=><div key={block.id} style={{display:'flex',alignItems:'center',gap:14,padding:'9px 0',borderBottom:'1px solid var(--border)'}}><span style={{fontVariantNumeric:'tabular-nums',color:'var(--purple)',fontWeight:600,minWidth:105}}>{block.inicio} – {block.fim}</span><strong style={{fontSize:'.9rem'}}>{block.titulo}</strong></div>)}</div>}</div></section>\n  <section className="dashboard-bottom">
   <div className="quote-card"><span className="eyebrow">DIREÇÃO DE VIDA</span><p>{direction?.lifeDirection||'Defina sua direção de vida.'}</p><small>{direction?.idealSelf||'Sua visão de futuro aparecerá aqui.'}</small><Link to="/planejamento">Revisar direção ↗</Link></div>
   <div className="focus-card"><span className="eyebrow">PRÓXIMAS PRIORIDADES</span><h3>{planningLoading?'Carregando planejamento…':priorities.length?'Metas em andamento':'Comece definindo suas metas.'}</h3>{priorities.length>0?<ul style={{paddingLeft:18,margin:'12px 0',display:'grid',gap:8}}>{priorities.map(goal=><li key={goal.id}><strong>{goal.title}</strong><small style={{display:'block',color:'var(--text-3)'}}>{goal.area}{goal.targetDate? ' · até '+format(new Date(goal.targetDate+'T12:00:00'),'dd/MM/yyyy'):''}</small></li>)}</ul>:<p>Registre objetivos no Planejamento de Vida para acompanhar seu progresso aqui.</p>}<small style={{display:'block',marginTop:10}}>{activeProjects.length} projeto(s) em andamento · {pending} tarefa(s) em aberto</small><Link to="/planejamento">Explorar planejamento ↗</Link></div>
  </section>
 </div>
}
