import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useDirection } from '../hooks/useDirection'
import { usePlanning } from '../hooks/usePlanning'

const areas = ['Carreira e finanças', 'Saúde e corpo', 'Desenvolvimento pessoal', 'Relacionamentos e família', 'Experiências e viagens', 'Hobbies e lazer']

export default function Planejamento() {
  const { direction, saveDirection } = useDirection()
  const { goals, projects, loading, addGoal, updateGoal, deleteGoal, addProject, updateProject, deleteProject } = usePlanning()
  const [goalTitle, setGoalTitle] = useState('')
  const [goalArea, setGoalArea] = useState(areas[0])
  const [goalDate, setGoalDate] = useState('2027-12-31')
  const [projectTitle, setProjectTitle] = useState('')
  const [projectGoal, setProjectGoal] = useState('')
  const [editingDirection, setEditingDirection] = useState(false)
  const [directionText, setDirectionText] = useState('')
  const [error, setError] = useState('')

  async function createGoal(e: React.FormEvent) {
    e.preventDefault(); setError('')
    try {
      await addGoal({ title: goalTitle.trim(), area: goalArea, description: '', targetDate: goalDate, status: 'ativa' })
      setGoalTitle('')
    } catch { setError('Não foi possível salvar a meta. Verifique as regras do Firebase.') }
  }
  async function createProject(e: React.FormEvent) {
    e.preventDefault(); setError('')
    if (!projectGoal) return
    try {
      await addProject({ title: projectTitle.trim(), goalId: projectGoal, description: '', targetDate: '', status: 'em_andamento' })
      setProjectTitle('')
    } catch { setError('Não foi possível salvar o projeto.') }
  }
  async function saveDirectionText(e: React.FormEvent) {
    e.preventDefault()
    try {
      await saveDirection({ lifeDirection: directionText, idealSelf: direction?.idealSelf || '', weeklyFocus: direction?.weeklyFocus || [], values: direction?.values || [], currentIncome: (direction as any)?.currentIncome || [], shouldIncome: (direction as any)?.shouldIncome || [] })
      setEditingDirection(false)
    } catch { setError('Não foi possível salvar sua direção.') }
  }

  return <div className="page page-wide fade-in planning-page">
    <div className="page-kicker"><Link to="/">Central de comando</Link><span>/</span> Planejamento de vida</div>
    <header className="planning-hero">
      <span className="eyebrow">VISÃO • ESCOLHAS • AÇÃO</span><h1>Planejamento de vida</h1>
      <p>Transforme sua direção em metas e projetos concretos.</p>
      <div className="north-star">
        <span className="eyebrow">MINHA DIREÇÃO</span>
        {editingDirection ? <form onSubmit={saveDirectionText} style={{display:'grid',gap:10}}>
          <input value={directionText} onChange={e=>setDirectionText(e.target.value)} placeholder="Qual é sua direção de vida?" required />
          <div><button className="btn btn-primary" type="submit">Salvar</button> <button className="btn btn-ghost" type="button" onClick={()=>setEditingDirection(false)}>Cancelar</button></div>
        </form> : <><strong>{direction?.lifeDirection || 'Defina sua direção de vida.'}</strong><small>{direction?.idealSelf || 'Sua visão de futuro começa aqui.'}</small><button className="btn btn-ghost btn-sm" onClick={()=>{setDirectionText(direction?.lifeDirection || '');setEditingDirection(true)}}>Editar direção</button></>}
      </div>
    </header>

    <section className="planning-year">
      <div><span className="eyebrow">PLANO ANUAL</span><h2>2027</h2><p>Liberdade financeira com qualidade de vida.</p></div>
      <div className="year-priority"><span>ESTRUTURA</span><strong>Direção → Metas → Projetos → Ações</strong></div>
    </section>

    <section className="areas-section">
      <div className="section-heading"><div><span className="eyebrow">METAS</span><h2>Minhas metas</h2></div><span className="section-note">{goals.length} cadastradas</span></div>
      <form className="card" onSubmit={createGoal} style={{display:'grid',gap:10,marginBottom:16}}>
        <input value={goalTitle} onChange={e=>setGoalTitle(e.target.value)} placeholder="Ex.: Alcançar R$ 1 milhão de patrimônio" required />
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
          <select value={goalArea} onChange={e=>setGoalArea(e.target.value)}>{areas.map(area=><option key={area}>{area}</option>)}</select>
          <input type="date" value={goalDate} onChange={e=>setGoalDate(e.target.value)} />
        </div>
        <button className="btn btn-primary" type="submit">Adicionar meta</button>
      </form>
      {loading ? <p>Carregando planejamento…</p> : goals.length === 0 ? <p className="planning-footnote">Ainda não há metas cadastradas. Comece adicionando uma acima.</p> :
        <div className="area-grid">{goals.map(goal=><article className="area-card" key={goal.id}>
          <div className="area-card-top"><span className="area-icon">◎</span><span className="area-number">{goal.status}</span></div>
          <h3>{goal.title}</h3><p>{goal.area} · prazo {goal.targetDate || 'não definido'}</p>
          <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
            <button className="btn btn-ghost btn-sm" onClick={()=>updateGoal(goal.id,{status:goal.status==='concluida'?'ativa':'concluida'})}>{goal.status==='concluida'?'Reabrir':'Concluir'}</button>
            <button className="btn btn-ghost btn-sm" onClick={()=>deleteGoal(goal.id).catch(e=>setError(e.message))}>Excluir</button>
          </div>
        </article>)}</div>}
    </section>

    <section className="areas-section">
      <div className="section-heading"><div><span className="eyebrow">EXECUÇÃO</span><h2>Projetos</h2></div><span className="section-note">{projects.length} cadastrados</span></div>
      <form className="card" onSubmit={createProject} style={{display:'grid',gap:10,marginBottom:16}}>
        <input value={projectTitle} onChange={e=>setProjectTitle(e.target.value)} placeholder="Nome do projeto" required />
        <select value={projectGoal} onChange={e=>setProjectGoal(e.target.value)} required><option value="">Vincular a uma meta</option>{goals.map(goal=><option key={goal.id} value={goal.id}>{goal.title}</option>)}</select>
        <button className="btn btn-primary" type="submit" disabled={!goals.length}>Adicionar projeto</button>
      </form>
      {projects.map(project=><div className="card" key={project.id} style={{marginBottom:8,display:'flex',gap:12,alignItems:'center',flexWrap:'wrap'}}>
        <div style={{flex:1,minWidth:180}}><strong>{project.title}</strong><p style={{margin:'4px 0',color:'var(--text-3)',fontSize:'.8rem'}}>Meta: {goals.find(g=>g.id===project.goalId)?.title || 'Meta não encontrada'}</p></div>
        <button className="btn btn-ghost btn-sm" onClick={()=>updateProject(project.id,{status:project.status==='concluido'?'em_andamento':'concluido'})}>{project.status==='concluido'?'Reabrir':'Concluir'}</button>
        <button className="btn btn-ghost btn-sm" onClick={()=>deleteProject(project.id)}>Excluir</button>
      </div>)}
    </section>
    {error && <p style={{color:'var(--red)'}}>{error}</p>}
    <p className="planning-footnote">As metas e projetos são salvos na sua conta. Próxima integração: transformar projetos em tarefas no módulo Hoje.</p>
  </div>
}
