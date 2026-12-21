import { useMemo, useState } from 'react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import QuickAdd from '../components/QuickAdd'
import { usePlanning, LifeProject } from '../hooks/usePlanning'
import { useTasks } from '../hooks/useTasks'

const suggestions = [
  { title: 'Avançar na avaliação FTMO — 100k', category: 'Trading', description: 'Avançar na avaliação de 100 mil dólares sem comprometer a gestão de risco.', startDate: '2027-01-01', targetDate: '2027-03-31', nextAction: 'Conferir o estado atual da avaliação e os limites disponíveis.' },
  { title: 'Buscar US$ 20 mil em payouts', category: 'Trading', description: 'Meta de resultado do trimestre. Acompanhar os valores efetivamente recebidos.', startDate: '2027-01-01', targetDate: '2027-03-31' },
  { title: 'Capital próprio — buscar saldo de US$ 7 mil', category: 'Trading', description: 'Meta de saldo para o trimestre, acompanhada conforme o desempenho da conta.', startDate: '2027-01-01', targetDate: '2027-03-31' },
  { title: 'Testar day trade em conta demo', category: 'Trading', description: 'Desenvolver e validar estratégias específicas para day trade em backtest e conta demo, separadas do swing trade.', startDate: '2027-02-01', targetDate: '2027-03-31', nextAction: 'Definir regras de entrada, saída e risco para o teste.' },
  { title: 'Iniciar aulas experimentais de tênis', category: 'Saúde e hobbies', description: 'Experimentar aulas em janeiro, praticar durante aproximadamente um mês e decidir se deseja continuar.', startDate: '2027-01-01', targetDate: '2027-01-31', nextAction: 'Pesquisar professores, quadras, horários e valores.' },
  { title: 'Programa de inglês — 12 semanas', category: 'Desenvolvimento', description: 'Iniciar o programa estruturado, estudar pela manhã e praticar conversação regularmente.', startDate: '2027-01-01', targetDate: '2027-03-31', nextAction: 'Definir o horário da primeira aula e preparar o material.' },
  { title: 'Organizar viagem à Patagônia', category: 'Viagens', description: 'Pesquisar roteiro, período, orçamento, passagens e hospedagem. A segunda quinzena de março depende da aprovação das férias.', startDate: '2027-01-01', targetDate: '2027-03-31', nextAction: 'Confirmar aprovação das férias e pesquisar roteiros.' },
]

const categoryOptions = ['Trading', 'Saúde e hobbies', 'Desenvolvimento', 'Viagens', 'Vida social', 'Família', 'Rotina', 'Pessoal', 'Outro']

function dateLabel(value?: string) {
  if (!value) return 'Sem data definida'
  return format(new Date(value + 'T12:00:00'), "dd 'de' MMM", { locale: ptBR })
}

export default function Planejamento() {
  const { projects, loading, addProject, updateProject, deleteProject } = usePlanning()
  const { tasks, addTask, completeTask, deleteTask } = useTasks()
  const [showForm, setShowForm] = useState(false)
  const [editingProject, setEditingProject] = useState<string | null>(null)
  const [showQuickAdd, setShowQuickAdd] = useState(false)
  const [selectedProject, setSelectedProject] = useState('')
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState(categoryOptions[0])
  const [description, setDescription] = useState('')
  const [startDate, setStartDate] = useState('')
  const [targetDate, setTargetDate] = useState('')
  const [nextAction, setNextAction] = useState('')
  const [firstActionDate, setFirstActionDate] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [filter, setFilter] = useState<'todos'|'em_andamento'|'futuro'|'pausado'|'concluido'>('todos')

  const active = useMemo(() => projects.filter(p => p.status === 'em_andamento'), [projects])
  const future = useMemo(() => projects.filter(p => p.status === 'futuro'), [projects])
  const done = useMemo(() => projects.filter(p => p.status === 'concluido'), [projects])
  const paused = useMemo(() => projects.filter(p => p.status === 'pausado'), [projects])
  const statusRank = (status: LifeProject['status']) => status === 'em_andamento' ? 0 : status === 'futuro' ? 1 : status === 'pausado' ? 2 : 3
  const visible = (filter === 'todos' ? projects : projects.filter(p => p.status === filter)).slice().sort((a,b) => statusRank(a.status)-statusRank(b.status) || (a.sortOrder ?? 999999) - (b.sortOrder ?? 999999) || a.createdAt-b.createdAt)
  const moveProject = async (project: LifeProject, direction: -1 | 1) => {
    const group = visible.filter(p => p.status === project.status).slice()
    const index = group.findIndex(p => p.id === project.id)
    const target = index + direction
    if (index < 0 || target < 0 || target >= group.length) return
    const [moved] = group.splice(index, 1)
    group.splice(target, 0, moved)
    try {
      await Promise.all(group.map((item, position) => updateProject(item.id, { sortOrder: position })))
    } catch {
      setError('Não foi possível salvar a nova ordem. Tente novamente.')
    }
  }
  const hasPendingAction = (project: LifeProject) => projectTasks(project.id).length > 0 || (!!project.nextAction && !tasks.some(t => t.projectId === project.id))
  const pendingTasks = tasks.filter(t => t.status === 'pendente')
  const overdue = pendingTasks.filter(t => t.date < format(new Date(), 'yyyy-MM-dd'))
  const weekEnd = new Date()
  weekEnd.setDate(weekEnd.getDate() + 7)
  const weekTasks = pendingTasks.filter(t => t.date >= format(new Date(), 'yyyy-MM-dd') && t.date <= format(weekEnd, 'yyyy-MM-dd')).sort((a,b) => a.date.localeCompare(b.date))
  const projectTasks = (id: string) => tasks.filter(t => t.projectId === id && t.status === 'pendente').sort((a,b) => a.date.localeCompare(b.date))
  const resetForm = () => { setTitle(''); setCategory(categoryOptions[0]); setDescription(''); setStartDate(''); setTargetDate(''); setNextAction(''); setFirstActionDate(''); setEditingProject(null); setShowForm(false) }
  const editProject = (project: LifeProject) => {
    setEditingProject(project.id); setTitle(project.title); setCategory(project.category || categoryOptions[0]); setDescription(project.description || '')
    setStartDate(project.startDate || ''); setTargetDate(project.targetDate || ''); setNextAction(project.nextAction || ''); setFirstActionDate(project.nextActionDate || '')
    setShowForm(true); window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function createProject(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    setSaving(true); setError('')
    try {
      const values = { title: title.trim(), category, description: description.trim(), startDate, nextAction: nextAction.trim(), nextActionDate: firstActionDate, targetDate }
      if (editingProject) await updateProject(editingProject, values)
      else await addProject({ ...values, goalId: '', status: 'futuro' as const })
      resetForm()
    } catch { setError('Não foi possível salvar o projeto. Tente novamente.') }
    finally { setSaving(false) }
  }

  async function addSuggestion(item: typeof suggestions[number]) {
    if (projects.some(p => p.title === item.title)) return
    setError('')
    try { await addProject({ ...item, goalId: '', status: 'futuro' }) }
    catch { setError('Não foi possível adicionar a sugestão.') }
  }

  async function activate(project: LifeProject) {
    try {
      await updateProject(project.id, { status: 'em_andamento', startDate: project.startDate || format(new Date(), 'yyyy-MM-dd') })
      if (project.nextAction && !tasks.some(t => t.projectId === project.id && t.status === 'pendente')) {
        await addTask({ title: project.nextAction, description: 'Primeira ação do projeto: ' + project.title, date: project.nextActionDate || project.startDate || format(new Date(), 'yyyy-MM-dd'), priority: 'media', impact: 'neutro', projectId: project.id, projectTitle: project.title })
      }
    } catch { setError('Não foi possível iniciar o projeto.') }
  }

  function openTask(projectId: string) { setSelectedProject(projectId); setShowQuickAdd(true) }

  const card = (project: LifeProject) => {
    const list = projectTasks(project.id)
    const projectDone = tasks.filter(t => t.projectId === project.id && t.status === 'concluida').length
    const total = list.length + projectDone
    const statusLabel = project.status === 'futuro' ? 'Planejado' : project.status === 'concluido' ? 'Concluído' : project.status === 'pausado' ? 'Pausado' : 'Em andamento'
    return <article className="card" key={project.id} style={{display:'grid',gap:8,padding:'12px 14px'}}>
      <div style={{display:'flex',justifyContent:'space-between',gap:10,alignItems:'center',flexWrap:'wrap'}}>
        <h3 style={{margin:0,fontSize:'1rem',lineHeight:1.3,minWidth:0}}>{project.title}</h3>
        <div style={{display:'flex',gap:5,alignItems:'center',flexWrap:'wrap'}}>
          <span className="tag" style={{fontSize:'.68rem',padding:'3px 8px',whiteSpace:'nowrap',background:project.status==='em_andamento'?'rgba(34,197,94,.16)':project.status==='futuro'?'rgba(59,130,246,.16)':project.status==='concluido'?'rgba(16,185,129,.16)':'rgba(148,163,184,.18)',color:project.status==='em_andamento'?'#22c55e':project.status==='futuro'?'#60a5fa':project.status==='concluido'?'#10b981':'var(--text-2)',border:'1px solid currentColor'}}>{statusLabel}</span>
          <span className="tag" style={{fontSize:'.66rem',padding:'3px 7px',whiteSpace:'nowrap',background:hasPendingAction(project)?'rgba(245,158,11,.14)':'rgba(148,163,184,.12)',color:hasPendingAction(project)?'#f59e0b':'var(--text-3)',border:'1px solid currentColor'}}>{hasPendingAction(project)?'Ação pendente':'Sem ação pendente'}</span>
        </div>
      </div>
      <div style={{fontSize:'.68rem',color:'var(--text-3)',letterSpacing:'.035em',textTransform:'uppercase'}}>
        {project.category || 'PROJETO'}{(project.startDate || project.targetDate) ? ' · ' + (project.startDate ? dateLabel(project.startDate) : '') + (project.targetDate ? ' – ' + dateLabel(project.targetDate) : '') : ''}
      </div>
      {project.description && <div style={{borderTop:'1px solid var(--border)',paddingTop:7}}>
        <span className="eyebrow" style={{fontSize:'.64rem'}}>{project.description.toLowerCase().startsWith('só ') ? 'CONDIÇÃO PARA AVANÇAR' : 'CONTEXTO / RESULTADO BUSCADO'}</span>
        <p style={{color:'var(--text-2)',fontSize:'.8rem',lineHeight:1.4,margin:'3px 0 0'}}>{project.description}</p>
      </div>}
      {project.nextAction && <div style={{borderTop:'1px solid var(--border)',paddingTop:7}}>
        <span className="eyebrow" style={{fontSize:'.64rem'}}>PRÓXIMA AÇÃO</span>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'baseline',gap:10,marginTop:3}}>
          <p style={{margin:0,fontSize:'.82rem',lineHeight:1.35,flex:1}}>{project.nextAction}</p>
          <small style={{color:'var(--text-3)',whiteSpace:'nowrap'}}>{dateLabel(project.nextActionDate)}</small>
        </div>
        <small style={{display:'block',color:'var(--text-3)',fontSize:'.68rem',marginTop:2}}>Prazo da ação</small>
      </div>}
      {project.status !== 'futuro' && project.status !== 'concluido' && <div style={{display:'grid',gap:5,borderTop:'1px solid var(--border)',paddingTop:7}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:8}}>
          <strong style={{fontSize:'.76rem'}}>Ações pendentes · {list.length}</strong>
          <button className="btn btn-ghost btn-sm" onClick={() => openTask(project.id)}>+ Ação</button>
        </div>
        {list.slice(0,4).map(task=><div key={task.id} style={{display:'flex',gap:7,alignItems:'center',padding:'4px 0',borderTop:'1px solid var(--border)'}}>
          <button aria-label="Concluir ação" onClick={() => completeTask(task.id)} style={{width:18,height:18,border:'1px solid var(--border-active)',borderRadius:5,flexShrink:0}}>✓</button>
          <div style={{flex:1,minWidth:0}}><div style={{fontSize:'.78rem'}}>{task.title}</div><small style={{color:'var(--text-3)',fontSize:'.68rem'}}>{dateLabel(task.date)}</small></div>
          <button className="btn btn-ghost btn-sm" onClick={() => deleteTask(task.id)}>×</button>
        </div>)}
        {list.length===0 && <p className="planning-footnote" style={{margin:0,fontSize:'.75rem'}}>Nenhuma ação cadastrada.</p>}
        {total>0&&<small style={{color:'var(--text-3)',fontSize:'.68rem'}}>{projectDone} de {total} ações concluídas</small>}
      </div>}
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:8,borderTop:'1px solid var(--border)',paddingTop:7}}>
        <div style={{display:'flex',gap:6,flexWrap:'wrap',alignItems:'center'}}>
          <button className="btn btn-ghost btn-sm" aria-label="Mover para cima" title="Mover para cima" disabled={visible.filter(p=>p.status===project.status).findIndex(p=>p.id===project.id)===0} onClick={()=>moveProject(project,-1)}>↑</button>
          <button className="btn btn-ghost btn-sm" aria-label="Mover para baixo" title="Mover para baixo" disabled={visible.filter(p=>p.status===project.status).findIndex(p=>p.id===project.id)===visible.filter(p=>p.status===project.status).length-1} onClick={()=>moveProject(project,1)}>↓</button>
          {project.status === 'futuro' && <button className="btn btn-primary btn-sm" onClick={() => activate(project)}>Iniciar</button>}
          <button className="btn btn-ghost btn-sm" onClick={() => editProject(project)}>Editar</button>
          {project.status === 'em_andamento' && <button className="btn btn-ghost btn-sm" onClick={() => updateProject(project.id,{status:'pausado'})}>Pausar</button>}
          {project.status === 'pausado' && <button className="btn btn-primary btn-sm" onClick={() => updateProject(project.id,{status:'em_andamento'})}>Retomar</button>}
          {project.status === 'concluido' && <button className="btn btn-ghost btn-sm" onClick={() => updateProject(project.id,{status:'em_andamento'})}>Reabrir</button>}
          {project.status !== 'concluido' && <button className="btn btn-ghost btn-sm" onClick={() => updateProject(project.id,{status:'concluido'})}>Concluir</button>}
        </div>
        <button className="btn btn-ghost btn-sm" onClick={() => { if (confirm('Excluir este projeto? As tarefas vinculadas não serão apagadas.')) deleteProject(project.id) }}>Excluir</button>
      </div>
    </article>
  }

  return <div className="page page-wide fade-in">
    <header style={{marginBottom:26}}>
      <span className="eyebrow">PLANEJAR MENOS • EXECUTAR MELHOR</span>
      <h1 className="page-title" style={{marginBottom:6}}>O que estou buscando</h1>
      <p style={{color:'var(--text-2)',maxWidth:680}}>Seus objetivos do trimestre em um só lugar. Acompanhe o que está em andamento e registre ações somente quando fizer sentido.</p>
    </header>

    <div className="area-grid" style={{marginBottom:22}}>
      <article className="area-card"><span className="eyebrow">EM ANDAMENTO</span><h2>{active.length}</h2><p>Projetos que estão recebendo sua atenção agora.</p></article>
      <article className="area-card"><span className="eyebrow">NA FILA</span><h2>{future.length}</h2><p>Ideias e projetos para começar quando chegar a hora.</p></article>
      <article className="area-card"><span className="eyebrow">AÇÕES NESTA SEMANA</span><h2>{weekTasks.length}</h2><p>{overdue.length} ação(ões) atrasada(s).</p></article>
    </div>

    {pendingTasks.length>0&&<section className="card" style={{marginBottom:22,display:'grid',gap:8}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:8,flexWrap:'wrap'}}>
        <div><span className="eyebrow">VISÃO GERAL</span><h2 style={{margin:'3px 0 0',fontSize:'1.05rem'}}>Ações pendentes</h2></div>
        <strong style={{fontSize:'.85rem'}}>{pendingTasks.length} {pendingTasks.length===1?'ação':'ações'}</strong>
      </div>
      {pendingTasks.slice().sort((a,b)=>a.date.localeCompare(b.date)).map(t=>{
        const isLate=t.date<format(new Date(),'yyyy-MM-dd')
        const linkedProject=projects.find(p=>p.id===t.projectId)
        return <div key={t.id} style={{display:'flex',alignItems:'center',gap:9,padding:'8px 0',borderTop:'1px solid var(--border)'}}>
          <button aria-label="Concluir ação" onClick={()=>completeTask(t.id)} style={{width:19,height:19,border:'1px solid var(--border-active)',borderRadius:5,flexShrink:0}}>✓</button>
          <div style={{flex:1,minWidth:0}}>
            <div style={{fontSize:'.84rem'}}>{t.title}</div>
            <small style={{color:'var(--text-3)',fontSize:'.7rem'}}>{linkedProject?.title || 'Ação avulsa'}</small>
          </div>
          <span style={{fontSize:'.72rem',whiteSpace:'nowrap',color:isLate?'var(--red)':'var(--text-2)'}}>{isLate?'Atrasada · ':''}{dateLabel(t.date)}</span>
          <button className="btn btn-ghost btn-sm" aria-label="Excluir ação" onClick={()=>deleteTask(t.id)}>×</button>
        </div>
      })}
    </section>}

    <section className="areas-section">
      <div className="section-heading">
        <div><span className="eyebrow">PLANEJAMENTO DO TRIMESTRE</span><h2>O que estou buscando</h2></div>
        <button className="btn btn-primary" onClick={() => editingProject ? resetForm() : setShowForm(v=>!v)}>{editingProject ? 'Cancelar edição' : '+ Novo objetivo'}</button>
      </div>
      {showForm&&<form className="card" onSubmit={createProject} style={{display:'grid',gap:10,marginBottom:16}}>
        <input autoFocus value={title} onChange={e=>setTitle(e.target.value)} placeholder="Ex.: Começar aulas de tênis" required />
        <select value={category} onChange={e=>setCategory(e.target.value)}>{categoryOptions.map(x=><option key={x}>{x}</option>)}</select>
        <textarea rows={2} value={description} onChange={e=>setDescription(e.target.value)} placeholder="Condição para avançar ou contexto (opcional)" />
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
          <label style={{fontSize:'.75rem'}}>Início previsto<input type="date" value={startDate} onChange={e=>setStartDate(e.target.value)} /></label>
          <label style={{fontSize:'.75rem'}}>Prazo final<input type="date" value={targetDate} onChange={e=>setTargetDate(e.target.value)} /></label>
        </div>
        <input value={nextAction} onChange={e=>setNextAction(e.target.value)} placeholder="Próxima ação (opcional)" />
        {nextAction&&<label style={{fontSize:'.75rem'}}>Quando fazer a próxima ação<input type="date" value={firstActionDate} onChange={e=>setFirstActionDate(e.target.value)} /></label>}
        <div style={{display:'flex',justifyContent:'flex-end',gap:8}}><button type="button" className="btn btn-ghost" onClick={resetForm}>Cancelar</button><button className="btn btn-primary" disabled={saving}>{saving ? 'Salvando…' : (editingProject ? 'Salvar alterações' : 'Salvar objetivo')}</button></div>
      </form>}
      <div style={{display:'flex',gap:8,flexWrap:'wrap',marginBottom:14}}>
        {([
          ['todos','Todos',projects.length + suggestions.filter(s=>!projects.some(p=>p.title===s.title)).length],
          ['em_andamento','Em andamento',active.length],
          ['futuro','Planejados',future.length],
          ['pausado','Pausados',paused.length],
          ['concluido','Concluídos',done.length],
        ] as const).map(([value,label,count])=><button key={value} className={filter===value?'btn btn-primary btn-sm':'btn btn-ghost btn-sm'} onClick={()=>setFilter(value)}>{label} ({count})</button>)}
      </div>
      {loading ? <p>Carregando objetivos…</p> : <div style={{display:'grid',gap:12}}>
        {visible.map(card)}
        {filter==='todos' && suggestions.filter(item=>!projects.some(p=>p.title===item.title)).map(item=><article className="card" key={'suggestion-'+item.title} style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:12,padding:'12px 14px'}}>
          <div style={{minWidth:0}}>
            <strong style={{fontSize:'.9rem'}}>{item.title}</strong>
            <small style={{display:'block',color:'var(--text-3)',fontSize:'.68rem',marginTop:3}}>{item.category} · 1º trimestre de 2027 · Sugestão do Notion</small>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={()=>addSuggestion(item)}>+ Adicionar</button>
        </article>)}
        {visible.length===0 && (filter!=='todos' || suggestions.every(item=>projects.some(p=>p.title===item.title))) && <div className="card"><p className="planning-footnote">Ainda não há objetivos nesta situação.</p></div>}
      </div>}
    </section>

        {error&&<p style={{color:'var(--red)'}}>{error}</p>}
    {showQuickAdd&&<QuickAdd onAdd={addTask} onClose={()=>setShowQuickAdd(false)} projects={active.map(p=>({id:p.id,title:p.title}))} initialProjectId={selectedProject}/>}
  </div>
}
