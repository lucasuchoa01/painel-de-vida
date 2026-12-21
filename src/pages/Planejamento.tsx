import { useMemo, useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import DirectionBlock from '../components/DirectionBlock'
import { useDirection } from '../hooks/useDirection'
import { useAnnualPlans, useQuarterlyPlans, usePlanning } from '../hooks/usePlanning'
import { useTasks } from '../hooks/useTasks'
import type { AnnualPlan } from '../hooks/usePlanning'

const areas = ['Carreira e finanças', 'Saúde e corpo', 'Desenvolvimento pessoal', 'Relacionamentos e família', 'Experiências e viagens', 'Hobbies e lazer']

// Conteúdo inicial importado do Notion. Só é usado quando ainda não existe uma direção salva.
const notionDirectionSeed = {
  lifeDirection: 'Ter um local fixo, viajar o mundo, viver de trading, empreender, cuidar do corpo, construir uma família e ter liberdade financeira, geográfica e de tempo. Quero construir meu futuro sem deixar de viver o presente.',
  idealSelf: 'Um homem financeiramente livre, saudável e disciplinado; que viaja e conhece culturas, é presente para a família, cultiva amizades e relacionamentos reais, é sociável, resiliente, emocionalmente equilibrado, aprende continuamente e inspira pelo exemplo.',
  weeklyFocus: [],
  values: ['Família em primeiro lugar', 'Fazer o bem', 'Liberdade', 'Crescimento contínuo', 'Humildade', 'Lealdade', 'Autocontrole', 'Resiliência', 'Sociabilidade'],
  currentIncome: ['Medicina S/A', 'Investimentos: renda fixa e variável com ações', 'Forex (capital próprio)', 'Forex (mesa proprietária)'],
  shouldIncome: ['Fazer o Claude planejar e executar campanhas de vendas, exemplo: Hospitais, agências, perfil executivo com lideranças, ações com lideranças.', 'Ações (estratégia de zigzag)', 'Abrir um negócio', 'Segunda conta de capital próprio', 'Operacional zigzag forex', 'Day trade ou operações de curto prazo'],
} as any

const lifePillars = [
  { title: 'Carreira e geração de renda', text: 'Medicina S/A como base de caixa; trading como projeto de liberdade e crescimento; investimentos e novas fontes de renda como diversificação.' },
  { title: 'Saúde e corpo', text: 'Musculação consistente, futebol, alimentação equilibrada, sono e saúde preventiva. Evoluir sem extremos.' },
  { title: 'Desenvolvimento pessoal', text: 'Inglês funcional e progressivo, comunicação, leitura, habilidades sociais, trading e aprendizado contínuo.' },
  { title: 'Relacionamentos e família', text: 'Estar presente para a família, fortalecer amizades, ampliar o círculo social e construir uma relação amorosa alinhada.' },
  { title: 'Experiências e liberdade', text: 'Uma grande viagem por ano, aventuras, natureza, novos esportes, hobbies e finais de semana vividos de verdade.' },
  { title: 'Propósito e identidade', text: 'Viver com consciência, gratidão, coragem, disciplina e autonomia; ajudar a família e gerar impacto positivo.' },
]

const visionMilestones = [
  { year: '2030', title: 'Vida com liberdade', text: 'Ter flexibilidade geográfica e de tempo, viver do trading/negócios, viajar por períodos maiores e manter um lugar fixo.' },
  { year: '35 anos', title: 'Patrimônio de R$ 1 milhão', text: 'Meta de longo prazo registrada no Notion. Revisar premissas e trajetória a cada ano.' },
  { year: 'Contínuo', title: 'Vida rica em experiências', text: 'Uma grande viagem e uma aventura nova por ano, mantendo espaço para família, amigos, saúde e hobbies.' },
]


export default function Planejamento() {
  const { direction, loading: directionLoading, error: directionError, saveDirection } = useDirection()
  const { goals, projects, loading, addGoal, updateGoal, deleteGoal, addProject, updateProject, deleteProject } = usePlanning()
  const { plans, loading: plansLoading, createPlan, closePlan } = useAnnualPlans()
  const { quarterlyPlans, saveQuarterlyPlan } = useQuarterlyPlans()
  const { tasks } = useTasks()
  const [year, setYear] = useState(2027)
  const [goalTitle, setGoalTitle] = useState('')
  const [goalArea, setGoalArea] = useState(areas[0])
  const [goalDate, setGoalDate] = useState('2027-12-31')
  const [projectTitle, setProjectTitle] = useState('')
  const [projectGoal, setProjectGoal] = useState('')
  const [review, setReview] = useState('')
  const [lessons, setLessons] = useState('')
  const [error, setError] = useState('')
  const [view, setView] = useState<'atual'|'historico'>('atual')
  const annualPlan = plans.find(p => p.year === year)
  const [quarter, setQuarter] = useState(1)
  const [quarterFocus, setQuarterFocus] = useState('')
  const [quarterGoalIds, setQuarterGoalIds] = useState<string[]>([])
  const [quarterSaved, setQuarterSaved] = useState(false)
  const yearGoals = useMemo(() => goals.filter(g => (g.year ?? 2027) === year), [goals, year])
  const yearProjects = useMemo(() => projects.filter(p => (p.year ?? 2027) === year), [projects, year])
  const currentQuarterPlan = quarterlyPlans.find(p => p.year === year && p.quarter === quarter)
  useEffect(() => { setQuarterFocus(currentQuarterPlan?.focus ?? ''); setQuarterGoalIds(currentQuarterPlan?.goalIds ?? []); setQuarterSaved(false) }, [currentQuarterPlan?.id, currentQuarterPlan?.updatedAt, year, quarter])
  const priorityGoals = yearGoals.filter(g => quarterGoalIds.includes(g.id))
  const projectsForPriority = yearProjects.filter(p => quarterGoalIds.includes(p.goalId))
  const tasksForProject = (projectId: string) => tasks.filter(t => t.projectId === projectId)
  const unprojectedGoals = yearGoals.filter(g => g.status === 'ativa' && !yearProjects.some(p => p.goalId === g.id))
  const projectsWithoutTasks = yearProjects.filter(p => p.status === 'em_andamento' && tasksForProject(p.id).length === 0)
  const archived = plans.filter(p => p.status === 'encerrado')

  async function createGoal(e: React.FormEvent) {
    e.preventDefault(); setError('')
    try { await addGoal({ title: goalTitle.trim(), area: goalArea, description: '', targetDate: goalDate, status: 'ativa', year }); setGoalTitle('') }
    catch { setError('Não foi possível salvar a meta. Verifique as regras do Firebase.') }
  }
  async function createProject(e: React.FormEvent) {
    e.preventDefault(); setError('')
    if (!projectGoal) return
    try { await addProject({ title: projectTitle.trim(), goalId: projectGoal, description: '', targetDate: '', status: 'em_andamento', year }); setProjectTitle('') }
    catch { setError('Não foi possível salvar o projeto.') }
  }
  async function startPlan() {
    try { await createPlan(year); setError('') } catch (e) { setError(e instanceof Error ? e.message : 'Não foi possível criar o planejamento.') }
  }
  async function finishPlan(plan: AnnualPlan) {
    if (!window.confirm('Encerrar este planejamento? Será salvo um retrato das metas e projetos, sem apagar os registros atuais.')) return
    try { await closePlan(plan, yearGoals, yearProjects, review, lessons); setReview(''); setLessons(''); setError('') }
    catch { setError('Não foi possível salvar o histórico.') }
  }

  return <div className="page page-wide fade-in planning-page">
    <div className="page-kicker"><Link to="/">Central de comando</Link><span>/</span> Meu planejamento</div>
    <header className="planning-hero">
      <span className="eyebrow">VISÃO • ESCOLHAS • AÇÃO</span><h1>Meu planejamento</h1>
      <p>Uma direção para a vida, transformada em escolhas, objetivos e projetos.</p>
    </header>

    {view === 'atual' ? <>
      <section className="areas-section">
        <div className="section-heading"><div><span className="eyebrow">ETAPA 1 • DIREÇÃO DE VIDA</span><h2>Visão, identidade e valores</h2></div></div>
        <p className="planning-footnote">Sua visão de longo prazo, a versão ideal de você, seus princípios e o que gera — ou deveria gerar — sua renda fazem parte do planejamento, não de uma área separada.</p>
        {directionLoading ? <p>Carregando sua direção…</p> : <div className="card"><DirectionBlock direction={direction ?? notionDirectionSeed} onSave={async data => {
          try { await saveDirection(data); setError('') } catch { setError('Não foi possível salvar sua direção.') }
        }} /></div>}
        {directionError && <p style={{color:'var(--red)'}}>{directionError}</p>}
      </section>

      <section className="areas-section">
        <div className="section-heading"><div><span className="eyebrow">MAPA DA VIDA • IMPORTADO DO NOTION</span><h2>Os pilares que quero construir</h2></div></div>
        <div className="area-grid">{lifePillars.map(pillar=><article className="area-card" key={pillar.title}><h3>{pillar.title}</h3><p>{pillar.text}</p></article>)}</div>
      </section>
      <section className="areas-section">
        <div className="section-heading"><div><span className="eyebrow">HORIZONTE DE LONGO PRAZO</span><h2>Marcos da minha visão</h2></div></div>
        <div className="area-grid">{visionMilestones.map(item=><article className="area-card" key={item.title}><span className="eyebrow">{item.year}</span><h3>{item.title}</h3><p>{item.text}</p></article>)}</div>
      </section>

      <section className="planning-year">
        <div><span className="eyebrow">PLANEJAMENTO ANUAL</span><h2>{year}</h2><p>{annualPlan ? (annualPlan.status === 'encerrado' ? 'Planejamento encerrado e preservado no histórico.' : 'Planejamento em andamento.') : 'Organize as metas e projetos deste ano.'}</p></div>
        <div className="year-priority" style={{display:'grid',gap:8}}>
          <label htmlFor="planning-year">Ano do planejamento</label>
          <input id="planning-year" type="number" min="2000" max="2100" value={year} onChange={e=>{ const nextYear = Number(e.target.value); setYear(nextYear); setGoalDate(nextYear + '-12-31') }}/>
          {!annualPlan && <button className="btn btn-primary" onClick={startPlan}>Criar planejamento de {year}</button>}
        </div>
      </section>

      {annualPlan?.status === 'encerrado' ? <div className="card"><strong>Este ano está encerrado.</strong><p>O registro foi preservado no histórico. Para consultar, abra a aba Histórico.</p></div> : <>
        <section className="areas-section">
          <div className="section-heading"><div><span className="eyebrow">ETAPA 2 • OBJETIVOS</span><h2>Minhas metas</h2></div><span className="section-note">{yearGoals.length} cadastradas</span></div>
          <form className="card" onSubmit={createGoal} style={{display:'grid',gap:10,marginBottom:16}}>
            <input value={goalTitle} onChange={e=>setGoalTitle(e.target.value)} placeholder="Ex.: Alcançar R$ 1 milhão de patrimônio" required />
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
              <select value={goalArea} onChange={e=>setGoalArea(e.target.value)}>{areas.map(area=><option key={area}>{area}</option>)}</select>
              <input type="date" value={goalDate} onChange={e=>setGoalDate(e.target.value)} />
            </div>
            <button className="btn btn-primary" type="submit">Adicionar meta</button>
          </form>
          {loading ? <p>Carregando planejamento…</p> : yearGoals.length === 0 ? <p className="planning-footnote">Ainda não há metas cadastradas para {year}.</p> :
            <div className="area-grid">{yearGoals.map(goal=><article className="area-card" key={goal.id}>
              <div className="area-card-top"><span className="area-icon">◎</span><span className="area-number">{goal.status}</span></div>
              <h3>{goal.title}</h3><p>{goal.area} · prazo {goal.targetDate || 'não definido'}</p>
              <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
                <button className="btn btn-ghost btn-sm" onClick={()=>updateGoal(goal.id,{status:goal.status==='concluida'?'ativa':'concluida'})}>{goal.status==='concluida'?'Reabrir':'Concluir'}</button>
                <button className="btn btn-ghost btn-sm" onClick={()=>deleteGoal(goal.id).catch(e=>setError(e.message))}>Excluir</button>
              </div>
            </article>)}</div>}
        </section>

        
        {error && <p style={{color:'var(--red)'}}>{error}</p>}
    <p className="planning-footnote">Seus planejamentos e registros são vinculados à sua conta. O histórico preserva uma fotografia do ano no momento do encerramento.</p>
  </div>
}
