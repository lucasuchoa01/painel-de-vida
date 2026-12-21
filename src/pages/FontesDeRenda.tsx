import { useMemo, useState } from 'react'
import { useIncomeSources, IncomeSource, IncomeStatus, IncomeKind } from '../hooks/useIncomeSources'

const statusLabel: Record<IncomeStatus,string> = { ativa:'Gerando renda', em_desenvolvimento:'Em desenvolvimento', em_avaliacao:'Em avaliação', pausada:'Pausada' }
const statusClass: Record<IncomeStatus,string> = { ativa:'success', em_desenvolvimento:'info', em_avaliacao:'warning', pausada:'muted' }
const suggestions = [
  {name:'Medicina S/A',category:'Trabalho e vendas',description:'Vendas, parcerias e projetos comerciais.',status:'ativa' as IncomeStatus,kind:'recorrente' as IncomeKind,nextAction:'Acompanhar carteira, propostas e oportunidades comerciais.'},
  {name:'Trading — capital próprio',category:'Trading',description:'Resultados realizados em operações com capital próprio. Separar lucro realizado de variação do saldo.',status:'em_avaliacao' as IncomeStatus,kind:'variavel' as IncomeKind,nextAction:'Registrar resultados líquidos realizados e retiradas.'},
  {name:'Mesas proprietárias',category:'Trading',description:'Acompanhar avaliações, contas financiadas e payouts efetivamente recebidos. Capital nominal não é renda.',status:'em_desenvolvimento' as IncomeStatus,kind:'variavel' as IncomeKind,nextAction:'Acompanhar regras, consistência e elegibilidade para payout.'},
  {name:'Investimentos',category:'Investimentos',description:'Separar rendimentos recebidos, ganhos realizados e valorização não realizada.',status:'ativa' as IncomeStatus,kind:'variavel' as IncomeKind,nextAction:'Acompanhar rendimentos e resultados realizados.'},
  {name:'Novos projetos comerciais',category:'Negócios',description:'Possíveis campanhas, parcerias ou serviços que possam gerar receita adicional.',status:'em_avaliacao' as IncomeStatus,kind:'eventual' as IncomeKind,nextAction:'Identificar uma oportunidade e validar demanda.'},
]
const money=(n?:number)=>n==null||!Number.isFinite(n)?'—':n.toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0})
export default function FontesDeRenda(){
 const {sources,loading,addSource,updateSource,deleteSource}=useIncomeSources()
 const [showForm,setShowForm]=useState(false)
 const [name,setName]=useState(''); const [category,setCategory]=useState('Trabalho e vendas'); const [description,setDescription]=useState('')
 const [status,setStatus]=useState<IncomeStatus>('em_avaliacao'); const [kind,setKind]=useState<IncomeKind>('variavel')
 const [actual,setActual]=useState(''); const [potential,setPotential]=useState(''); const [nextAction,setNextAction]=useState(''); const [notes,setNotes]=useState('')
 const [filter,setFilter]=useState<'todas'|'ativas'|'oportunidades'>('todas'); const [error,setError]=useState('')
 const active=sources.filter(s=>s.status==='ativa')
 const opportunities=sources.filter(s=>s.status==='em_desenvolvimento'||s.status==='em_avaliacao')
 const actualTotal=useMemo(()=>active.reduce((sum,s)=>sum+(Number(s.actualMonthly)||0),0),[active])
 const visible=sources.filter(s=>filter==='todas'?true:filter==='ativas'?s.status==='ativa':s.status==='em_desenvolvimento'||s.status==='em_avaliacao')
 async function save(e:React.FormEvent){e.preventDefault();setError('');try{await addSource({name:name.trim(),category,description,status,kind,actualMonthly:actual===''?undefined:Number(actual),potentialMonthly:potential===''?undefined:Number(potential),nextAction,notes});setName('');setDescription('');setActual('');setPotential('');setNextAction('');setNotes('');setShowForm(false)}catch{setError('Não foi possível salvar. Verifique os dados e tente novamente.')}}
 async function addSuggestion(s:typeof suggestions[number]){if(sources.some(x=>x.name===s.name))return;try{await addSource({...s,actualMonthly:undefined,potentialMonthly:undefined,notes:''})}catch{setError('Não foi possível adicionar a sugestão.')}}
 const card=(s:IncomeSource)=><article className="card" key={s.id} style={{display:'grid',gap:10}}>
  <div style={{display:'flex',justifyContent:'space-between',gap:12,alignItems:'flex-start',flexWrap:'wrap'}}>
   <div style={{flex:1,minWidth:0}}><div style={{display:'flex',gap:7,flexWrap:'wrap',alignItems:'center',marginBottom:6}}><span className="eyebrow">{s.category}</span><span className="tag">{statusLabel[s.status]}</span></div><h3 style={{margin:'0 0 5px'}}>{s.name}</h3>{s.description&&<p style={{margin:0,color:'var(--text-2)',fontSize:'.85rem'}}>{s.description}</p>}</div>
   <select aria-label="Status da fonte" value={s.status} onChange={e=>updateSource(s.id,{status:e.target.value as IncomeStatus})} style={{maxWidth:180}}>{Object.entries(statusLabel).map(([v,l])=><option value={v} key={v}>{l}</option>)}</select>
  </div>
  <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(130px,1fr))',gap:8}}>
   <div style={{background:'var(--bg-3)',padding:10,borderRadius:8}}><small style={{color:'var(--text-3)'}}>REALIZADO / MÊS</small><strong style={{display:'block',marginTop:3}}>{money(s.actualMonthly)}</strong></div>
   <div style={{background:'var(--bg-3)',padding:10,borderRadius:8}}><small style={{color:'var(--text-3)'}}>POTENCIAL ESTIMADO</small><strong style={{display:'block',marginTop:3}}>{money(s.potentialMonthly)}</strong></div>
   <div style={{background:'var(--bg-3)',padding:10,borderRadius:8}}><small style={{color:'var(--text-3)'}}>TIPO</small><strong style={{display:'block',marginTop:3}}>{s.kind==='recorrente'?'Recorrente':s.kind==='variavel'?'Variável':'Eventual'}</strong></div>
  </div>
  {s.nextAction&&<div style={{padding:'9px 11px',borderRadius:8,background:'var(--bg-3)'}}><span className="eyebrow">PRÓXIMA AÇÃO</span><p style={{margin:'4px 0 0',fontSize:'.85rem'}}>{s.nextAction}</p></div>}
  {s.notes&&<p className="planning-footnote">{s.notes}</p>}
  <div style={{display:'flex',justifyContent:'flex-end'}}><button className="btn btn-ghost btn-sm" onClick={()=>{if(confirm('Excluir esta fonte de renda?'))deleteSource(s.id)}}>Excluir</button></div>
 </article>
 return <div className="page page-wide fade-in">
  <header style={{marginBottom:24}}><span className="eyebrow">RENDA • TRABALHO • OPORTUNIDADES</span><h1 className="page-title" style={{marginBottom:6}}>Fontes de renda</h1><p style={{color:'var(--text-2)',maxWidth:700}}>Entenda o que gera dinheiro hoje, o que está em desenvolvimento e quais oportunidades podem se transformar em novas fontes de renda.</p></header>
  <div className="area-grid" style={{marginBottom:22}}>
   <article className="area-card"><span className="eyebrow">FONTES ATIVAS</span><h2>{active.length}</h2><p>Fontes marcadas como geradoras de renda.</p></article>
   <article className="area-card"><span className="eyebrow">OPORTUNIDADES</span><h2>{opportunities.length}</h2><p>Em desenvolvimento ou avaliação.</p></article>
   <article className="area-card"><span className="eyebrow">RENDA MENSAL INFORMADA</span><h2 style={{fontSize:'1.35rem'}}>{money(actualTotal)}</h2><p>Soma apenas dos valores preenchidos nas fontes ativas.</p></article>
  </div>
  <section className="areas-section">
   <div className="section-heading"><div><span className="eyebrow">MAPEAMENTO</span><h2>Suas fontes e possibilidades</h2></div><button className="btn btn-primary" onClick={()=>setShowForm(v=>!v)}>+ Nova fonte</button></div>
   {showForm&&<form className="card" onSubmit={save} style={{display:'grid',gap:10,marginBottom:16}}>
    <input value={name} onChange={e=>setName(e.target.value)} placeholder="Nome da fonte ou oportunidade" required/>
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}><input value={category} onChange={e=>setCategory(e.target.value)} placeholder="Categoria"/><select value={status} onChange={e=>setStatus(e.target.value as IncomeStatus)}>{Object.entries(statusLabel).map(([v,l])=><option value={v} key={v}>{l}</option>)}</select></div>
    <textarea rows={2} value={description} onChange={e=>setDescription(e.target.value)} placeholder="Descrição / como gera dinheiro"/>
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}><label style={{fontSize:'.75rem'}}>Realizado mensal (R$)<input type="number" min="0" step="0.01" value={actual} onChange={e=>setActual(e.target.value)} placeholder="Opcional"/></label><label style={{fontSize:'.75rem'}}>Potencial mensal (R$)<input type="number" min="0" step="0.01" value={potential} onChange={e=>setPotential(e.target.value)} placeholder="Estimativa opcional"/></label></div>
    <select value={kind} onChange={e=>setKind(e.target.value as IncomeKind)}><option value="recorrente">Recorrente</option><option value="variavel">Variável</option><option value="eventual">Eventual</option></select>
    <input value={nextAction} onChange={e=>setNextAction(e.target.value)} placeholder="Próxima ação para desenvolver esta fonte"/>
    <textarea rows={2} value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Observações"/>
    <div style={{display:'flex',justifyContent:'flex-end',gap:8}}><button type="button" className="btn btn-ghost" onClick={()=>setShowForm(false)}>Cancelar</button><button className="btn btn-primary">Salvar fonte</button></div>
   </form>}
   <div style={{display:'flex',gap:8,flexWrap:'wrap',marginBottom:14}}>{(['todas','ativas','oportunidades'] as const).map(f=><button key={f} className={filter===f?'btn btn-primary btn-sm':'btn btn-ghost btn-sm'} onClick={()=>setFilter(f)}>{f==='todas'?'Todas':f==='ativas'?'Gerando renda':'Oportunidades'}</button>)}</div>
   {loading?<p>Carregando fontes…</p>:visible.length?<div style={{display:'grid',gap:12}}>{visible.map(card)}</div>:<div className="card"><p className="planning-footnote">Nenhuma fonte nesta categoria. Adicione uma fonte ou escolha uma sugestão abaixo.</p></div>}
  </section>
  <section className="areas-section"><div className="section-heading"><div><span className="eyebrow">PONTO DE PARTIDA</span><h2>Sugestões para cadastrar</h2></div></div><p className="planning-footnote">São apenas sugestões para você revisar. Nada é adicionado sem sua escolha e os valores não são presumidos.</p><div className="card" style={{display:'grid',gap:8}}>{suggestions.map(s=>{const exists=sources.some(x=>x.name===s.name);return <div key={s.name} style={{display:'flex',justifyContent:'space-between',gap:10,alignItems:'center',padding:'8px 0',borderBottom:'1px solid var(--border)'}}><div style={{minWidth:0}}><strong style={{fontSize:'.86rem'}}>{s.name}</strong><small style={{display:'block',color:'var(--text-3)'}}>{s.category} · {statusLabel[s.status]}</small></div><button className="btn btn-ghost btn-sm" disabled={exists} onClick={()=>addSuggestion(s)}>{exists?'Adicionado':'+ Adicionar'}</button></div>})}</div></section>
  <p className="planning-footnote">Importante: capital nominal de mesa proprietária não é renda. Registre payouts quando forem efetivamente recebidos. Em investimentos, diferencie rendimentos recebidos, ganhos realizados e valorização ainda não realizada.</p>
  {error&&<p style={{color:'var(--red)'}}>{error}</p>}
 </div>
}
