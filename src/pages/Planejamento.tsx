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

    <div className="section-heading" style={{display:'flex',gap:8,flexWrap:'wrap',marginBottom:20}}>
      <button className={view==='atual'?'btn btn-primary':'btn btn-ghost'} onClick={()=>setView('atual')}>Planejamento</button>
      <button className={view==='historico'?'btn btn-primary':'btn btn-ghost'} onClick={()=>setView('historico')}>Histórico ({archived.length})</button>
    </div>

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

        
        <section className="areas-section">
          <div className="section-heading"><div><span className="eyebrow">ETAPA 3 • PRIORIDADES</span><h2>Planejamento trimestral</h2></div></div>
          <div className="card" style={{display:'grid',gap:14}}>
            <p className="planning-footnote">Escolha poucas metas para concentrar energia nos próximos três meses. O restante continua no planejamento anual, sem virar obrigação imediata.</p>
            <div style={{display:'flex',gap:10,alignItems:'center',flexWrap:'wrap'}}>
              <label htmlFor="quarter-select">Trimestre</label>
              <select id="quarter-select" value={quarter} onChange={e=>setQuarter(Number(e.target.value))} style={{maxWidth:180}}>
                <option value={1}>1º trimestre · Jan–Mar</option><option value={2}>2º trimestre · Abr–Jun</option><option value={3}>3º trimestre · Jul–Set</option><option value={4}>4º trimestre · Out–Dez</option>
              </select><strong>{year}</strong>
            </div>
            <label htmlFor="quarter-focus">Resultado principal que quero alcançar neste trimestre</label>
            <textarea id="quarter-focus" rows={3} value={quarterFocus} onChange={e=>setQuarterFocus(e.target.value)} placeholder="Quais resultados concretos você quer alcançar?" />
            <div><strong>Metas prioritárias do trimestre</strong><p className="planning-footnote">Selecione as metas anuais que realmente terão foco neste período.</p>
              {yearGoals.filter(g=>g.status==='ativa').map(goal=><label key={goal.id} style={{display:'flex',gap:10,alignItems:'center',padding:'8px 0',borderBottom:'1px solid var(--border)'}}>
                <input type="checkbox" checked={quarterGoalIds.includes(goal.id)} onChange={e=>setQuarterGoalIds(ids=>e.target.checked?[...ids,goal.id]:ids.filter(id=>id!==goal.id))} /><span>{goal.title}</span><small style={{marginLeft:'auto',color:'var(--text-3)'}}>{goal.area}</small>
              </label>)}
              {yearGoals.filter(g=>g.status==='ativa').length===0&&<p className="planning-footnote">Cadastre suas metas anuais primeiro para selecioná-las aqui.</p>}
            </div>
            <button className="btn btn-primary" onClick={async()=>{try{await saveQuarterlyPlan(year,quarter,quarterFocus,quarterGoalIds);setQuarterSaved(true);setError('')}catch{setError('Não foi possível salvar o planejamento trimestral.')}}}>Salvar prioridades do trimestre</button>
            {quarterSaved&&<span style={{color:'var(--green)',fontSize:'.82rem'}}>✓ Planejamento trimestral salvo.</span>}
          </div>
          <div className="area-grid" style={{marginTop:14}}>
            <article className="area-card"><span className="eyebrow">ACOMPANHAMENTO</span><h3>{priorityGoals.length} metas prioritárias</h3><p>{projectsForPriority.length} projetos vinculados a essas metas.</p></article>
            <article className="area-card"><span className="eyebrow">PRECISA DE UM PROJETO</span><h3>{unprojectedGoals.length} metas sem projeto</h3><p>Metas ativas que ainda não foram transformadas em um plano de execução.</p></article>
            <article className="area-card"><span className="eyebrow">PRÓXIMO PASSO</span><h3>{projectsWithoutTasks.length} projetos sem tarefas</h3><p>Projetos em andamento que ainda precisam de uma próxima ação cadastrada.</p></article>
          </div>
          {projectsForPriority.length>0&&<div className="card" style={{marginTop:14}}><strong>Projetos ligados às prioridades</strong>{projectsForPriority.map(project=><div key={project.id} style={{display:'flex',justifyContent:'space-between',gap:10,padding:'9px 0',borderBottom:'1px solid var(--border)',flexWrap:'wrap'}}><span>{project.title}</span><small style={{color:'var(--text-3)'}}>{tasksForProject(project.id).filter(t=>t.status==='concluida').length}/{tasksForProject(project.id).length} tarefas concluídas</small></div>)}</div>}
        </section>

<section className="areas-section">
          <div className="section-heading"><div><span className="eyebrow">ETAPA 3 • EXECUÇÃO</span><h2>Projetos</h2></div><span className="section-note">{yearProjects.length} cadastrados</span></div>
          <form className="card" onSubmit={createProject} style={{display:'grid',gap:10,marginBottom:16}}>
            <input value={projectTitle} onChange={e=>setProjectTitle(e.target.value)} placeholder="Nome do projeto" required />
            <select value={projectGoal} onChange={e=>setProjectGoal(e.target.value)} required><option value="">Vincular a uma meta</option>{yearGoals.map(goal=><option key={goal.id} value={goal.id}>{goal.title}</option>)}</select>
            <button className="btn btn-primary" type="submit" disabled={!yearGoals.length}>Adicionar projeto</button>
          </form>
          {yearProjects.map(project=><div className="card" key={project.id} style={{marginBottom:8,display:'flex',gap:12,alignItems:'center',flexWrap:'wrap'}}>
            <div style={{flex:1,minWidth:180}}><strong>{project.title}</strong><p style={{margin:'4px 0',color:'var(--text-3)',fontSize:'.8rem'}}>Meta: {yearGoals.find(g=>g.id===project.goalId)?.title || 'Meta não encontrada'}</p></div>
            <button className="btn btn-ghost btn-sm" onClick={()=>updateProject(project.id,{status:project.status==='concluido'?'em_andamento':'concluido'})}>{project.status==='concluido'?'Reabrir':'Concluir'}</button>
            <button className="btn btn-ghost btn-sm" onClick={()=>deleteProject(project.id)}>Excluir</button>
          </div>)}
        </section>
      </>}
      {annualPlan?.status === 'em_andamento' && <section className="areas-section card" style={{display:'grid',gap:10}}>
        <span className="eyebrow">FECHAMENTO ANUAL</span><h2>Quando chegar a hora, registre sua revisão</h2>
        <textarea rows={3} value={review} onChange={e=>setReview(e.target.value)} placeholder="O que consegui realizar? O que ficou pelo caminho?" />
        <textarea rows={3} value={lessons} onChange={e=>setLessons(e.target.value)} placeholder="O que aprendi? O que quero fazer diferente?" />
        <button className="btn btn-ghost" onClick={()=>finishPlan(annualPlan)}>Encerrar {year} e guardar no histórico</button>
        <p className="planning-footnote">O encerramento salva uma cópia das metas e projetos daquele ano. Os registros originais não são apagados.</p>
      </section>}
    </> : <section className="areas-section">
      <span className="eyebrow">SUA TRAJETÓRIA</span><h2>Histórico de planejamentos</h2>
      <p className="planning-footnote">Cada ano encerrado fica preservado com as metas, projetos, resultados e aprendizados registrados no fechamento.</p>
      <article className="card" style={{marginBottom:12}}>
        <div className="area-card-top"><h2>2026 · Registro importado do Notion</h2><span className="area-number">Histórico de origem</span></div>
        <p>O documento de 2026 registra como concluídos: viagem ao Peru, aprovação nas fases 1 e 2 da FTMO e retomada do inglês. Também registra a aprovação em avaliações de mesas proprietárias e a construção da estratégia própria. Os demais itens permanecem como pendentes ou sem confirmação no arquivo original.</p>
        <p className="planning-footnote">Este é um retrato do documento enviado, não uma auditoria retroativa de resultados. O fechamento anual poderá complementar esse registro com seu balanço e aprendizados.</p>
      </article>
      {plansLoading ? <p>Carregando histórico…</p> : archived.length === 0 ? <div className="card"><strong>Seu histórico de fechamentos começa aqui.</strong><p>O registro de 2026 importado do Notion está acima. Os próximos anos encerrados aparecerão aqui com metas, resultados e aprendizados preservados.</p></div> :
        archived.map(plan=><article className="card" key={plan.id} style={{marginBottom:12}}>
          <div className="area-card-top"><h2>{plan.year}</h2><span className="area-number">Encerrado</span></div>
          <p><strong>{plan.goalsSnapshot?.filter(g=>g.status==='concluida').length ?? 0}</strong> metas concluídas de {plan.goalsSnapshot?.length ?? 0} registradas.</p>
          <p><strong>{plan.projectsSnapshot?.filter(p=>p.status==='concluido').length ?? 0}</strong> projetos concluídos de {plan.projectsSnapshot?.length ?? 0} registrados.</p>
          {plan.review && <div><strong>Balanço do ano</strong><p style={{whiteSpace:'pre-wrap'}}>{plan.review}</p></div>}
          {plan.lessons && <div><strong>Aprendizados</strong><p style={{whiteSpace:'pre-wrap'}}>{plan.lessons}</p></div>}
        </article>)}
    </section>}
    {error && <p style={{color:'var(--red)'}}>{error}</p>}
    <p className="planning-footnote">Seus planejamentos e registros são vinculados à sua conta. O histórico preserva uma fotografia do ano no momento do encerramento.</p>
  </div>
}
