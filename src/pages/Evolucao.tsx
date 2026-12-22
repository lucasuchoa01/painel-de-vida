import { useState } from 'react'
import { useDailyLog } from '../hooks/useDailyLog'
import { useTasks } from '../hooks/useTasks'

const skipReasonLabel: Record<string, string> = {
  preguica: '😴 Preguiça',
  tempo: '⏱ Sem tempo',
  esqueci: '🫥 Esqueci',
  dificil: '🧱 Difícil',
}

const Pill = ({ text, onRemove, color }: { text: string; onRemove: () => void; color?: string }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', background: 'var(--bg-4)', border: `1px solid ${color ?? 'var(--border)'}`, borderRadius: 20, fontSize: '0.8rem', color: 'var(--text-2)' }}>
    {text}
    <button onClick={onRemove} style={{ color: 'var(--text-3)', fontSize: '0.7rem', background: 'none', border: 'none', cursor: 'pointer' }}>✕</button>
  </span>
)

export default function Evolucao() {
  const { growAreas, toStudy, saveEvolutionConfig } = useDailyLog()
  const { tasks } = useTasks()
  const [growInput, setGrowInput] = useState('')
  const [studyInput, setStudyInput] = useState('')
  const [localGrow, setLocalGrow] = useState<string[] | null>(null)
  const [localStudy, setLocalStudy] = useState<string[] | null>(null)
  const currentGrow = localGrow ?? growAreas
  const currentStudy = localStudy ?? toStudy

  const addGrow = async () => {
    if (!growInput.trim()) return
    const next = [...currentGrow, growInput.trim()]
    setLocalGrow(next); setGrowInput('')
    await saveEvolutionConfig({ growAreas: next, toStudy: currentStudy })
  }
  const removeGrow = async (i: number) => {
    const next = currentGrow.filter((_, j) => j !== i)
    setLocalGrow(next)
    await saveEvolutionConfig({ growAreas: next, toStudy: currentStudy })
  }
  const addStudy = async () => {
    if (!studyInput.trim()) return
    const next = [...currentStudy, studyInput.trim()]
    setLocalStudy(next); setStudyInput('')
    await saveEvolutionConfig({ growAreas: currentGrow, toStudy: next })
  }
  const removeStudy = async (i: number) => {
    const next = currentStudy.filter((_, j) => j !== i)
    setLocalStudy(next)
    await saveEvolutionConfig({ growAreas: currentGrow, toStudy: next })
  }

  const problematicTasks = tasks.filter(t => t.status === 'pendente' && Math.floor((Date.now() - new Date(t.date).getTime()) / 86400000) >= 2)
  const reasonCounts: Record<string, number> = {}
  tasks.forEach(t => { if (t.reason) reasonCounts[t.reason] = (reasonCounts[t.reason] ?? 0) + 1 })
  const topReason = Object.entries(reasonCounts).sort((a,b) => b[1]-a[1])[0]

  return <div className="page">
    <h1 className="page-title">📈 Evolução</h1>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {problematicTasks.length > 0 && <div style={{ background: 'var(--amber-dim)', border: '1px solid var(--amber-border)', borderRadius: 'var(--radius)', padding: '16px 20px' }}>
        <div style={{ fontSize: '.75rem', color: 'var(--amber)', fontFamily: 'var(--font-mono)', marginBottom: 10, letterSpacing: '.05em' }}>⚠ TAREFAS SENDO ADIADAS</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {problematicTasks.map(t => <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '.83rem', color: 'var(--text)' }}>
            <span style={{ color: 'var(--amber)', fontFamily: 'var(--font-mono)', fontSize: '.72rem', minWidth: 40 }}>+{Math.floor((Date.now()-new Date(t.date).getTime())/86400000)}d</span>
            <span>{t.title}</span>
            {t.reason && <span style={{ marginLeft: 'auto', fontSize: '.72rem', color: 'var(--text-3)' }}>{skipReasonLabel[t.reason]}</span>}
          </div>)}
        </div>
      </div>}
      {topReason && <div style={{ background: 'var(--bg-3)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 10, fontSize: '.83rem', color: 'var(--text-2)' }}>
        <span style={{ fontSize: '1.1rem' }}>🔎</span><span>Seu principal motivo de adiamento é <strong style={{ color: 'var(--text)' }}>{skipReasonLabel[topReason[0]]}</strong> ({topReason[1]}x)</span>
      </div>}
      <div style={{ borderTop: '1px solid var(--border)', paddingTop: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div className="card">
          <div className="section-header"><div className="section-title">🧠 Em que posso evoluir</div></div>
          <p style={{ fontSize: '.78rem', color: 'var(--text-3)', fontStyle: 'italic', marginBottom: 12, lineHeight: 1.5 }}>Áreas de conhecimento ou habilidades que você quer desenvolver. Ex: estoicismo, linguagem corporal, neurociência.</p>
          <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
            <input placeholder="Ex: Estoicismo, linguagem corporal..." value={growInput} onChange={e => setGrowInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && addGrow()} />
            <button className="btn btn-ghost" onClick={addGrow}>+</button>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>{currentGrow.map((v,i) => <Pill key={i} text={v} color="rgba(167,139,250,0.3)" onRemove={() => removeGrow(i)} />)}</div>
        </div>
        <div className="card">
          <div className="section-header"><div className="section-title">🔍 Coisas para pesquisar / estudar</div></div>
          <p style={{ fontSize: '.78rem', color: 'var(--text-3)', fontStyle: 'italic', marginBottom: 12, lineHeight: 1.5 }}>Temas, livros, vídeos ou assuntos que você quer investigar. Adicione quando lembrar, consuma quando puder.</p>
          <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
            <input placeholder="Ex: Livro A Arte da Guerra, mercado de opções..." value={studyInput} onChange={e => setStudyInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && addStudy()} />
            <button className="btn btn-ghost" onClick={addStudy}>+</button>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>{currentStudy.map((v,i) => <Pill key={i} text={v} color="rgba(251,191,36,0.3)" onRemove={() => removeStudy(i)} />)}</div>
        </div>
      </div>
    </div>
  </div>
}
