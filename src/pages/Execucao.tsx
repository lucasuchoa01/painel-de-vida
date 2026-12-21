import { useMemo, useState } from 'react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import QuickAdd from '../components/QuickAdd'
import { usePlanning, LifeProject } from '../hooks/usePlanning'
import { useTasks } from '../hooks/useTasks'

const suggestions = [
  { title: 'Concluir avaliação The5ers — 200k', category: 'Trading', description: 'Concluir a primeira avaliação de 200 mil dólares, seguindo o plano operacional e os limites de risco.', startDate: '2027-01-01', targetDate: '2027-03-31', nextAction: 'Revisar as regras da avaliação e definir o plano de execução.' },
  { title: 'Avançar na avaliação FTMO — 100k', category: 'Trading', description: 'Avançar na avaliação de 100 mil dólares sem comprometer a gestão de risco.', startDate: '2027-01-01', targetDate: '2027-03-31', nextAction: 'Conferir o estado atual da avaliação e os limites disponíveis.' },
  { title: 'Buscar US$ 20 mil em payouts', category: 'Trading', description: 'Acompanhar payouts efetivamente recebidos no trimestre, sem confundir capital nominal com renda realizada.', startDate: '2027-01-01', targetDate: '2027-03-31', nextAction: 'Registrar payouts recebidos e acompanhar elegibilidade.' },
  { title: 'Capital próprio — buscar saldo de US$ 7 mil', category: 'Trading', description: 'Operar capital próprio com gerenciamento de risco rigoroso.', startDate: '2027-01-01', targetDate: '2027-03-31', nextAction: 'Registrar saldo inicial e definir aportes/limites de risco.' },
  { title: 'Testar day trade em conta demo', category: 'Trading', description: 'Desenvolver e validar estratégias específicas para day trade em backtest e conta demo, separadas do swing trade.', startDate: '2027-02-01', targetDate: '2027-03-31', nextAction: 'Definir regras de entrada, saída e risco para o teste.' },
  { title: 'Comprar avaliação FTMO — 200k', category: 'Trading', description: 'Avaliar a compra da avaliação de 200 mil dólares, respeitando orçamento e prioridades.', startDate: '2027-01-01', targetDate: '2027-03-31', nextAction: 'Revisar orçamento, regras e momento adequado para compra.' },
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
  const [filter, setFilter] = useState<'ativos'|'futuros'|'todos'>('ativos')

  const active = useMemo(() => projects.filter(p => p.status === 'em_andamento'), [projects])
  const future = useMemo(() => projects.filter(p => p.status === 'futuro'), [projects])
  const done = useMemo(() => projects.filter(p => p.status === 'concluido'), [projects])
  const visible = filter === 'ativos' ? active : filter === 'futuros' ? future : projects
  const pendingTasks = tasks.filter(t => t.status === 'pendente')
  const overdue = pendingTasks.filter(t => t.date < format(new Date(), 'yyyy-MM-dd'))
  const weekEnd = new Date()
  weekEnd.setDate(weekEnd.getDate() + 7)
  const weekTasks = pendingTasks.filter(t => t.date >= format(new Date(), 'yyyy-MM-dd') && t.date <= format(weekEnd, 'yyyy-MM-dd')).sort((a,b) => a.date.localeCompare(b.date))
  const projectTasks = (id: string) => tasks.filter(t => t.projectId === id && t.status === 'pendente').sort((a,b) => a.date.localeCompare(b.date))
  const resetForm = () => { setTitle(''); setCategory(categoryOptions[0]); setDescription(''); setStartDate(''); setTargetDate(''); setNextAction(''); setFirstActionDate(''); setShowForm(false) }

  async function createProject(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    setSaving(true); setError('')
    try {
      const created = { title: title.trim(), category, description: description.trim(), startDate, nextAction: nextAction.trim(), nextActionDate: firstActionDate, targetDate, status: 'futuro' as const }
      await addProject({ ...created, goalId: '' })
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
      <div style={{display:'flex',justifyContent:'space-between',gap:10,alignItems:'center'}}>
        <h3 style={{margin:0,fontSize:'1rem',lineHeight:1.3,minWidth:0}}>{project.title}</h3>
        <span className="tag" style={{fontSize:'.68rem',padding:'3px 8px',whiteSpace:'nowrap'}}>{statusLabel}</span>
      </div>
      <div style={{fontSize:'.68rem',color:'var(--text-3)',letterSpacing:'.035em',textTransform:'uppercase'}}>
        {project.category || 'PROJETO'}{(project.startDate || project.targetDate) ? ' · ' + (project.startDate ? dateLabel(project.startDate) : '') + (project.targetDate ? ' – ' + dateLabel(project.targetDate) : '') : ''}
      </div>
      {project.description && <div style={{borderTop:'1px solid var(--border)',paddingTop:7}}>
        <span className="eyebrow" style={{fontSize:'.64rem'}}>SÓ CONSIGO AVANÇAR QUANDO...</span>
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
        <div style={{display:'flex',gap:6,flexWrap:'wrap'}}>
          {project.status === 'futuro' && <button className="btn btn-primary btn-sm" onClick={() => activate(project)}>Iniciar</button>}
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
      <h1 className="page-title" style={{marginBottom:6}}>Execução</h1>
      <p style={{color:'var(--text-2)',maxWidth:680}}>O Notion guarda sua visão e seus objetivos. Aqui ficam os projetos que você decidiu colocar em prática e as próximas ações para fazê-los avançar.</p>
    </header>

    <div className="area-grid" style={{marginBottom:22}}>
      <article className="area-card"><span className="eyebrow">EM ANDAMENTO</span><h2>{active.length}</h2><p>Projetos que estão recebendo sua atenção agora.</p></article>
      <article className="area-card"><span className="eyebrow">NA FILA</span><h2>{future.length}</h2><p>Ideias e projetos para começar quando chegar a hora.</p></article>
      <article className="area-card"><span className="eyebrow">AÇÕES NESTA SEMANA</span><h2>{weekTasks.length}</h2><p>{overdue.length} ação(ões) atrasada(s).</p></article>
    </div>

    {overdue.length>0&&<section className="card" style={{marginBottom:18,borderColor:'var(--red)'}}><strong style={{color:'var(--red)'}}>Ações atrasadas</strong>{overdue.map(t=><div key={t.id} style={{display:'flex',justifyContent:'space-between',gap:10,padding:'8px 0',borderBottom:'1px solid var(--border)'}}><span>{t.title}</span><small>{dateLabel(t.date)}</small></div>)}</section>}

    <section className="areas-section">
      <div className="section-heading"><div><span className="eyebrow">COLOQUE EM PRÁTICA</span><h2>O que você quer começar?</h2></div><button className="btn btn-primary" onClick={() => setShowForm(v=>!v)}>+ Novo projeto</button></div>
      {showForm&&<form className="card" onSubmit={createProject} style={{display:'grid',gap:10,marginBottom:16}}>
        <input autoFocus value={title} onChange={e=>setTitle(e.target.value)} placeholder="Ex.: Começar aulas de tênis" required />
        <select value={category} onChange={e=>setCategory(e.target.value)}>{categoryOptions.map(x=><option key={x}>{x}</option>)}</select>
        <textarea rows={2} value={description} onChange={e=>setDescription(e.target.value)} placeholder="O que significa concluir este projeto? (opcional)" />
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
          <label style={{fontSize:'.75rem'}}>Início previsto<input type="date" value={startDate} onChange={e=>setStartDate(e.target.value)} /></label>
          <label style={{fontSize:'.75rem'}}>Prazo final<input type="date" value={targetDate} onChange={e=>setTargetDate(e.target.value)} /></label>
        </div>
        <input value={nextAction} onChange={e=>setNextAction(e.target.value)} placeholder="Primeira ação (ex.: pesquisar professores)" />
        {nextAction&&<label style={{fontSize:'.75rem'}}>Quando fazer a primeira ação<input type="date" value={firstActionDate} onChange={e=>setFirstActionDate(e.target.value)} /></label>}
        <div style={{display:'flex',justifyContent:'flex-end',gap:8}}><button type="button" className="btn btn-ghost" onClick={resetForm}>Cancelar</button><button className="btn btn-primary" disabled={saving}>{saving?'Salvando…':'Salvar na fila de projetos'}</button></div>
      </form>}
      <div className="card" style={{marginBottom:16}}>
        <strong>Começar pelo seu planejamento do 1º trimestre</strong>
        <p className="planning-footnote">Estas são sugestões extraídas do seu Notion. Adicione à fila apenas o que deseja acompanhar no Painel de Vida.</p>
        <div style={{display:'grid',gap:8,marginTop:10}}>
          {suggestions.map(item=>{
            const exists=projects.some(p=>p.title===item.title)
            return <div key={item.title} style={{display:'flex',justifyContent:'space-between',gap:10,alignItems:'center',padding:'8px 0',borderTop:'1px solid var(--border)'}}>
              <div style={{minWidth:0}}><strong style={{fontSize:'.84rem'}}>{item.title}</strong><small style={{display:'block',color:'var(--text-3)'}}>{item.category} · {item.startDate ? 'Início em janeiro/fevereiro' : 'Sem início definido'}</small></div>
              <button className="btn btn-ghost btn-sm" disabled={exists} onClick={()=>addSuggestion(item)}>{exists?'Adicionado':'+ Adicionar'}</button>
            </div>
          })}
        </div>
      </div>
    </section>

    <section className="areas-section">
      <div className="section-heading"><div><span className="eyebrow">SEUS PROJETOS</span><h2>O que está em movimento</h2></div></div>
      <div style={{display:'flex',gap:8,flexWrap:'wrap',marginBottom:14}}>
        <button className={filter==='ativos'?'btn btn-primary btn-sm':'btn btn-ghost btn-sm'} onClick={()=>setFilter('ativos')}>Em andamento ({active.length})</button>
        <button className={filter==='futuros'?'btn btn-primary btn-sm':'btn btn-ghost btn-sm'} onClick={()=>setFilter('futuros')}>A iniciar ({future.length})</button>
        <button className={filter==='todos'?'btn btn-primary btn-sm':'btn btn-ghost btn-sm'} onClick={()=>setFilter('todos')}>Todos ({projects.length})</button>
      </div>
      {loading ? <p>Carregando projetos…</p> : visible.length===0 ? <div className="card"><p className="planning-footnote">{filter==='ativos'?'Você ainda não tem projetos em andamento. Escolha uma sugestão acima ou inicie um projeto da sua fila.':filter==='futuros'?'Sua fila está vazia. Adicione um projeto para começar mais tarde.':'Nenhum projeto cadastrado ainda.'}</p></div> :
        <div style={{display:'grid',gap:12}}>{visible.map(card)}</div>}
    </section>

    {done.length>0&&<section className="areas-section"><div className="section-heading"><div><span className="eyebrow">CONCLUÍDOS</span><h2>O que você já realizou</h2></div></div><div style={{display:'grid',gap:8}}>{done.map(p=><div className="card" key={p.id} style={{display:'flex',justifyContent:'space-between',gap:10}}><strong>{p.title}</strong><button className="btn btn-ghost btn-sm" onClick={()=>updateProject(p.id,{status:'em_andamento'})}>Reabrir</button></div>)}</div></section>}
    {error&&<p style={{color:'var(--red)'}}>{error}</p>}
    {showQuickAdd&&<QuickAdd onAdd={addTask} onClose={()=>setShowQuickAdd(false)} projects={active.map(p=>({id:p.id,title:p.title}))} initialProjectId={selectedProject}/>}
  </div>
}
