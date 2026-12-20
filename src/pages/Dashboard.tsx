import { Link } from 'react-router-dom'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { useTasks } from '../hooks/useTasks'

const shortcuts = [
  { to: '/planejamento', icon: '◎', title: 'Planejamento de vida', desc: 'Objetivos, prioridades e direção para 2027' },
  { to: '/rotina', icon: '◷', title: 'Minha rotina', desc: 'Organize seus horários e compromissos' },
  { to: '/evolucao', icon: '↗', title: 'Evolução', desc: 'Acompanhe seus registros e progresso' },
  { to: '/fim-de-semana', icon: '✦', title: 'Experiências', desc: 'Ideias e planos para aproveitar melhor o tempo' },
]

export default function Dashboard() {
  const { tasks, todayTasks, overdueTasks, concluidasHoje, loading } = useTasks()
  const today = format(new Date(), "EEEE, d 'de' MMMM", { locale: ptBR })
  const pending = tasks.filter(t => t.status === 'pendente').length
  const completed = tasks.filter(t => t.status === 'concluida').length

  return (
    <div className="page page-wide fade-in dashboard">
      <div className="dashboard-topline"><span className="eyebrow">SUA CENTRAL DE COMANDO</span><span className="today-date">{today}</span></div>
      <section className="welcome">
        <div><p className="eyebrow">UM DIA DE CADA VEZ. UMA VIDA COM DIREÇÃO.</p><h1>Bom te ver por aqui.</h1><p className="welcome-copy">Organize o presente, acompanhe sua evolução e mantenha seus objetivos em movimento.</p></div>
        <Link className="btn btn-primary" to="/planejamento">Ver meu planejamento <span>↗</span></Link>
      </section>

      <section className="stats-grid" aria-label="Resumo de tarefas">
        <article className="stat-card"><span className="stat-label">Tarefas de hoje</span><strong>{loading ? '—' : todayTasks.length}</strong><small>pendentes para hoje</small></article>
        <article className="stat-card"><span className="stat-label">Concluídas hoje</span><strong className="stat-green">{loading ? '—' : concluidasHoje.length}</strong><small>passos realizados</small></article>
        <article className="stat-card"><span className="stat-label">Atrasadas</span><strong className={overdueTasks.length ? 'stat-red' : ''}>{loading ? '—' : overdueTasks.length}</strong><small>precisam de atenção</small></article>
        <article className="stat-card"><span className="stat-label">Em aberto</span><strong>{loading ? '—' : pending}</strong><small>{completed} concluídas no total</small></article>
      </section>

      <section className="dashboard-section">
        <div className="section-heading"><div><span className="eyebrow">COMECE POR AQUI</span><h2>Seu espaço de vida</h2></div><Link to="/hoje">Abrir tarefas diárias ↗</Link></div>
        <div className="shortcut-grid">{shortcuts.map(item => <Link className="shortcut-card" to={item.to} key={item.to}><span className="shortcut-icon">{item.icon}</span><span className="shortcut-title">{item.title}</span><span className="shortcut-desc">{item.desc}</span><span className="shortcut-arrow">↗</span></Link>)}</div>
      </section>

      <section className="dashboard-bottom">
        <div className="quote-card"><span className="eyebrow">DIREÇÃO</span><p>Viver de trading e viajar o mundo.</p><small>Uma direção de longo prazo para orientar as escolhas do presente.</small></div>
        <div className="focus-card"><span className="eyebrow">FOCO DE 2027</span><h3>Construir uma vida com mais liberdade.</h3><p>Avançar na independência financeira, cuidar do corpo, desenvolver idiomas e criar experiências que valham a pena.</p><Link to="/planejamento">Explorar prioridades ↗</Link></div>
      </section>
    </div>
  )
}
