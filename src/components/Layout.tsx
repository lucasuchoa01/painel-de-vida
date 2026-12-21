import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'

const groups = [
  { title: 'VISÃO GERAL', items: [{ to: '/', label: 'Central de comando', icon: '⌂', exact: true }] },
  { title: 'EXECUÇÃO', items: [{ to: '/planejamento', label: 'Execução', icon: '◎' }, { to: '/fontes-de-renda', label: 'Fontes de renda', icon: '
  { title: 'ORGANIZAÇÃO', items: [{ to: '/hoje', label: 'Tarefas de hoje', icon: '◈' }, { to: '/rotina', label: 'Rotina', icon: '◷' }, { to: '/fim-de-semana', label: 'Fim de semana', icon: '✦' }] },
  { title: 'EVOLUÇÃO', items: [{ to: '/evolucao', label: 'Acompanhamento', icon: '↗' }] },
  { title: 'ESPAÇO PESSOAL', items: [{ to: '/livre', label: 'Páginas e anotações', icon: '▤' }] },
]

export default function Layout({ children }: { children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const pageTitle = groups.flatMap(g => g.items).find(i => i.to === location.pathname)?.label || 'Painel de vida'
  return <div className="app-shell">
    {menuOpen && <button className="sidebar-overlay" aria-label="Fechar menu" onClick={() => setMenuOpen(false)} />}
    <aside className={`app-sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
      <div className="brand"><span className="brand-mark">P.</span><div><strong>PAINEL DE VIDA</strong><small>SEU SISTEMA PESSOAL</small></div></div>
      <nav className="sidebar-nav">{groups.map(group => <div className="nav-group" key={group.title}><span className="nav-group-title">{group.title}</span>{group.items.map(item => <NavLink key={item.to} to={item.to} end={item.exact} onClick={() => setMenuOpen(false)} className={({isActive}) => `nav-link ${isActive ? 'active' : ''}`}><span className="nav-icon">{item.icon}</span>{item.label}</NavLink>)}</div>)}</nav>
      <div className="sidebar-footer"><span className="status-dot" /> SEU ESPAÇO, SUAS ESCOLHAS</div>
    </aside>
    <div className="app-main"><header className="app-header"><button className="menu-toggle" onClick={() => setMenuOpen(v => !v)} aria-label="Abrir menu">☰</button><span className="header-context">{pageTitle}</span><span className="header-date">CENTRAL PESSOAL</span></header><main className="app-content">{children}</main></div>
  </div>
}
 }] },
  { title: 'ORGANIZAÇÃO', items: [{ to: '/hoje', label: 'Tarefas de hoje', icon: '◈' }, { to: '/rotina', label: 'Rotina', icon: '◷' }, { to: '/fim-de-semana', label: 'Fim de semana', icon: '✦' }] },
  { title: 'EVOLUÇÃO', items: [{ to: '/evolucao', label: 'Acompanhamento', icon: '↗' }] },
  { title: 'ESPAÇO PESSOAL', items: [{ to: '/livre', label: 'Páginas e anotações', icon: '▤' }] },
]

export default function Layout({ children }: { children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const pageTitle = groups.flatMap(g => g.items).find(i => i.to === location.pathname)?.label || 'Painel de vida'
  return <div className="app-shell">
    {menuOpen && <button className="sidebar-overlay" aria-label="Fechar menu" onClick={() => setMenuOpen(false)} />}
    <aside className={`app-sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
      <div className="brand"><span className="brand-mark">P.</span><div><strong>PAINEL DE VIDA</strong><small>SEU SISTEMA PESSOAL</small></div></div>
      <nav className="sidebar-nav">{groups.map(group => <div className="nav-group" key={group.title}><span className="nav-group-title">{group.title}</span>{group.items.map(item => <NavLink key={item.to} to={item.to} end={item.exact} onClick={() => setMenuOpen(false)} className={({isActive}) => `nav-link ${isActive ? 'active' : ''}`}><span className="nav-icon">{item.icon}</span>{item.label}</NavLink>)}</div>)}</nav>
      <div className="sidebar-footer"><span className="status-dot" /> SEU ESPAÇO, SUAS ESCOLHAS</div>
    </aside>
    <div className="app-main"><header className="app-header"><button className="menu-toggle" onClick={() => setMenuOpen(v => !v)} aria-label="Abrir menu">☰</button><span className="header-context">{pageTitle}</span><span className="header-date">CENTRAL PESSOAL</span></header><main className="app-content">{children}</main></div>
  </div>
}
