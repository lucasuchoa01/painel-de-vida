import { useState } from 'react'
import { format } from 'date-fns'
import { collection, doc, writeBatch } from 'firebase/firestore'
import { db } from '../firebase'
import { useAuth } from '../context/AuthContext'
import { useTasks } from '../hooks/useTasks'
import { usePages } from '../hooks/usePages'
import { useIdeas } from '../hooks/useIdeas'
import IdeasBlock from '../components/IdeasBlock'
import { FreePage, FreeSectionType } from '../types'

export default function PaginaLivre() {
  const ideas = useIdeas()
  const { user } = useAuth()
  const { tasks, loading: tasksLoading } = useTasks()
  const [migrating, setMigrating] = useState(false)
  const [migrationError, setMigrationError] = useState('')
  const today = format(new Date(), 'yyyy-MM-dd')
  const overdueTasks = tasks.filter(task => task.status === 'pendente' && task.date < today)

  const {
    pages, loading,
    createPage, updatePage, deletePage,
    addSection, updateSection, deleteSection,
    moveSectionUp, moveSectionDown,
    addItem, toggleItem, removeItem,
  } = usePages()

  const [selectedPage, setSelectedPage] = useState<FreePage | null>(null)
  const [newPageTitle, setNewPageTitle] = useState('')
  const [addingPage, setAddingPage] = useState(false)
  const [newSectionTitle, setNewSectionTitle] = useState('')
  const [newSectionType, setNewSectionType] = useState<FreeSectionType>('list')
  const [addingSection, setAddingSection] = useState(false)
  const [itemInputs, setItemInputs] = useState<Record<string, string>>({})
  const [editingTitle, setEditingTitle] = useState(false)
  const [titleDraft, setTitleDraft] = useState('')

  const migrateOverdueTasks = async () => {
    if (!user || overdueTasks.length === 0 || migrating) return
    const count = overdueTasks.length
    if (count > 450) {
      setMigrationError('Há mais de 450 tarefas atrasadas. Divida a migração em etapas para evitar exceder o limite seguro.')
      return
    }
    if (!confirm(`Mover ${count} ações atrasadas para Ideias livres e excluí-las da Execução? As tarefas serão preservadas como ideias.`)) return
    setMigrating(true)
    setMigrationError('')
    try {
      const batch = writeBatch(db)
      const now = Date.now()
      overdueTasks.forEach(task => {
        const ideaRef = doc(collection(db, 'ideas'))
        const details = [
          task.description?.trim(),
          task.date ? `Data anterior: ${format(new Date(task.date + 'T12:00:00'), 'dd/MM/yyyy')}` : '',
        ].filter(Boolean)
        batch.set(ideaRef, {
          content: [task.title, ...details].join(' — '),
          userId: user.uid,
          createdAt: now,
        })
        batch.delete(doc(db, 'tasks', task.id))
      })
      await batch.commit()
    } catch (error) {
      console.error('Erro ao arquivar ações atrasadas como ideias:', error)
      setMigrationError('Não foi possível concluir a transferência. Nenhuma tarefa foi removida; tente novamente.')
    } finally {
      setMigrating(false)
    }
  }

  // Sync selectedPage com updates do Firestore
  const currentPage = selectedPage ? pages.find((p) => p.id === selectedPage.id) ?? null : null

  const handleCreatePage = async () => {
    if (!newPageTitle.trim()) return
    await createPage(newPageTitle.trim())
    setNewPageTitle('')
    setAddingPage(false)
  }

  const handleAddSection = async () => {
    if (!currentPage || !newSectionTitle.trim()) return
    await addSection(currentPage, newSectionType, newSectionTitle.trim())
    setNewSectionTitle('')
    setAddingSection(false)
  }

  const handleAddItem = async (sectionId: string) => {
    if (!currentPage || !itemInputs[sectionId]?.trim()) return
    await addItem(currentPage, sectionId, itemInputs[sectionId].trim())
    setItemInputs((prev) => ({ ...prev, [sectionId]: '' }))
  }

  // LISTA DE PÁGINAS
  if (!currentPage) {
    return (
      <div className="page">
        <h1 className="page-title">📄 Páginas e anotações</h1>

        <section className="card" style={{ marginBottom: 18 }}>
          <div className="section-header">
            <div className="section-title" style={{ color: 'var(--amber)' }}>
              💡 Ideias livres
              <span className="section-count">{ideas.items.length}</span>
            </div>
          </div>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-3)', marginBottom: 14 }}>
            Um espaço rápido para guardar ideias e pensamentos, sem precisar organizar tudo agora.
          </p>
          <IdeasBlock
            items={ideas.items.map(i => ({ id: i.id, content: i.content }))}
            onAdd={ideas.add}
            onRemove={ideas.remove}
            placeholder="Anote uma ideia..."
            field="content"
            color="var(--amber)"
          />
          <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div>
                <strong style={{ fontSize: '.88rem' }}>Arquivar ações atrasadas</strong>
                <p style={{ color: 'var(--text-3)', fontSize: '.78rem', margin: '4px 0 0' }}>
                  {tasksLoading ? 'Verificando tarefas...' : `${overdueTasks.length} ações pendentes com data passada serão transformadas em ideias.`}
                </p>
              </div>
              <button className="btn btn-ghost" onClick={migrateOverdueTasks} disabled={tasksLoading || migrating || overdueTasks.length === 0}>
                {migrating ? 'Transferindo...' : 'Mover para ideias'}
              </button>
            </div>
            {migrationError && <p style={{ color: 'var(--red)', fontSize: '.82rem', marginTop: 8 }}>{migrationError}</p>}
          </div>
        </section>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {addingPage ? (
            <div className="card" style={{ display: 'flex', gap: 8 }}>
              <input autoFocus placeholder="Nome da página..." value={newPageTitle} onChange={(e) => setNewPageTitle(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleCreatePage()} />
              <button className="btn btn-primary" onClick={handleCreatePage}>Criar</button>
              <button className="btn btn-ghost" onClick={() => setAddingPage(false)}>Cancelar</button>
            </div>
          ) : (
            <button className="btn btn-primary" style={{ alignSelf: 'flex-start' }} onClick={() => setAddingPage(true)}>+ Nova página</button>
          )}

          {loading ? (
            <div style={{ color: 'var(--text-3)', fontSize: '0.85rem' }}>Carregando...</div>
          ) : pages.length === 0 ? (
            <div className="card"><div className="empty"><div className="empty-icon">📄</div><div>Nenhuma página ainda. Crie a primeira!</div></div></div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {pages.map((page) => (
                <div key={page.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }} onClick={() => setSelectedPage(page)}>
                  <span style={{ flex: 1, fontWeight: 500, color: 'var(--text)' }}>📄 {page.title}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>{page.sections.length} seção{page.sections.length !== 1 ? 'ões' : ''}</span>
                  <button className="btn btn-ghost" style={{ fontSize: '0.8rem', padding: '4px 8px' }} onClick={(e) => { e.stopPropagation(); if (confirm(`Deletar "${page.title}"?`)) deletePage(page.id) }}>🗑</button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    )
  }

  // PÁGINA ABERTA
  return (
    <div className="page">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <button className="btn btn-ghost" onClick={() => setSelectedPage(null)} style={{ fontSize: '0.85rem' }}>← Voltar</button>
        {editingTitle ? (
          <input autoFocus value={titleDraft} onChange={(e) => setTitleDraft(e.target.value)} onBlur={async () => { if (titleDraft.trim()) await updatePage(currentPage.id, { title: titleDraft.trim() }); setEditingTitle(false) }} onKeyDown={async (e) => { if (e.key === 'Enter') { if (titleDraft.trim()) await updatePage(currentPage.id, { title: titleDraft.trim() }); setEditingTitle(false) } }} style={{ fontSize: '1.4rem', fontWeight: 700, background: 'transparent', border: 'none', borderBottom: '2px solid var(--amber)', color: 'var(--text)', outline: 'none' }} />
        ) : (
          <h1 className="page-title" style={{ marginBottom: 0, cursor: 'pointer' }} onClick={() => { setTitleDraft(currentPage.title); setEditingTitle(true) }} title="Clique para editar">{currentPage.title} ✎</h1>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {currentPage.sections.map((section, idx) => (
          <div key={section.id} className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-3)' }}>{section.type === 'list' ? '📋' : '📝'}</span>
              <span style={{ fontWeight: 600, color: 'var(--text)', flex: 1 }}>{section.title}</span>
              <button className="btn btn-ghost" style={{ fontSize: '0.75rem', padding: '2px 6px' }} onClick={() => moveSectionUp(currentPage, section.id)} disabled={idx === 0}>↑</button>
              <button className="btn btn-ghost" style={{ fontSize: '0.75rem', padding: '2px 6px' }} onClick={() => moveSectionDown(currentPage, section.id)} disabled={idx === currentPage.sections.length - 1}>↓</button>
              <button className="btn btn-ghost" style={{ fontSize: '0.75rem', padding: '2px 6px', color: 'var(--red)' }} onClick={() => { if (confirm('Deletar seção?')) deleteSection(currentPage, section.id) }}>🗑</button>
            </div>
            {section.type === 'list' && (
              <div>
                <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                  <input placeholder="Adicionar item..." value={itemInputs[section.id] ?? ''} onChange={(e) => setItemInputs((prev) => ({ ...prev, [section.id]: e.target.value }))} onKeyDown={(e) => e.key === 'Enter' && handleAddItem(section.id)} />
                  <button className="btn btn-ghost" onClick={() => handleAddItem(section.id)}>+</button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {section.items.map((item) => (
                    <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 8px', borderRadius: 'var(--radius-sm)', background: item.done ? 'var(--bg-3)' : 'transparent' }}>
                      <input type="checkbox" checked={item.done} onChange={() => toggleItem(currentPage, section.id, item.id)} style={{ width: 16, height: 16, minWidth: 16, cursor: 'pointer', accentColor: 'var(--amber)', margin: 0 }} />
                      <span style={{ flex: 1, fontSize: '0.88rem', color: 'var(--text-2)', textDecoration: item.done ? 'line-through' : 'none', opacity: item.done ? 0.5 : 1 }}>{item.text}</span>
                      <button onClick={() => removeItem(currentPage, section.id, item.id)} style={{ background: 'none', border: 'none', color: 'var(--text-3)', cursor: 'pointer', fontSize: '0.75rem', padding: '0 4px', opacity: 0.6 }}>✕</button>
                    </div>
                  ))}
                  {section.items.length === 0 && <div style={{ color: 'var(--text-3)', fontSize: '0.82rem' }}>Nenhum item ainda.</div>}
                </div>
              </div>
            )}
            {section.type === 'text' && (
              <textarea rows={4} placeholder="Escreva aqui..." value={section.content} onChange={(e) => updateSection(currentPage, section.id, { content: e.target.value })} onBlur={(e) => updateSection(currentPage, section.id, { content: e.target.value })} />
            )}
          </div>
        ))}
        {addingSection ? (
          <div className="card" style={{ display: 'flex', gap: 8 }}>
            <input autoFocus placeholder="Nome da seção..." value={newSectionTitle} onChange={(e) => setNewSectionTitle(e.target.value)} />
            <select value={newSectionType} onChange={(e) => setNewSectionType(e.target.value as FreeSectionType)}><option value="list">Lista</option><option value="text">Texto</option></select>
            <button className="btn btn-primary" onClick={handleAddSection}>Criar</button>
            <button className="btn btn-ghost" onClick={() => setAddingSection(false)}>Cancelar</button>
          </div>
        ) : (
          <button className="btn btn-primary" style={{ alignSelf: 'flex-start' }} onClick={() => setAddingSection(true)}>+ Adicionar seção</button>
        )}
      </div>
    </div>
  )
}
