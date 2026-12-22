import { useEffect, useState } from 'react'
import { useDirection } from '../hooks/useDirection'

function TagList({ title, hint, placeholder, color, values, onChange }: {
 title:string; hint:string; placeholder:string; color:string; values:string[]; onChange:(items:string[])=>void
}) {
 const [input,setInput]=useState('')
 const add=()=>{const value=input.trim();if(value&&!values.includes(value)){onChange([...values,value]);setInput('')}}
 return <section style={{marginBottom:28}}>
  <label style={{display:'block',fontSize:'.82rem',fontWeight:700,color,marginBottom:5}}>{title}</label>
  <p style={{fontSize:'.8rem',color:'var(--text-3)',fontStyle:'italic',margin:'0 0 12px'}}>{hint}</p>
  <div style={{display:'flex',gap:8,marginBottom:10}}>
   <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();add()}}} placeholder={placeholder} />
   <button type="button" className="btn btn-ghost" onClick={add}>+</button>
  </div>
  <div style={{display:'flex',flexWrap:'wrap',gap:7}}>
   {values.map((value,index)=><span key={index} style={{display:'inline-flex',alignItems:'center',gap:7,padding:'6px 11px',background:'var(--bg-4)',border:`1px solid ${color}55`,borderRadius:22,fontSize:'.82rem',color:'var(--text-2)'}}>
    {value}<button type="button" aria-label={`Remover ${value}`} onClick={()=>onChange(values.filter((_,i)=>i!==index))} style={{color:'var(--text-3)',background:'none',border:0,cursor:'pointer'}}>×</button>
   </span>)}
   {!values.length&&<span style={{fontSize:'.8rem',color:'var(--text-3)'}}>Nenhum item cadastrado.</span>}
  </div>
 </section>
}

export default function FontesDeRenda(){
 const {direction,loading,error,saveDirection}=useDirection()
 const [currentIncome,setCurrentIncome]=useState<string[]>([])
 const [shouldIncome,setShouldIncome]=useState<string[]>([])
 const [saving,setSaving]=useState(false)
 const [saved,setSaved]=useState(false)
 useEffect(()=>{if(direction){const current=(direction as any).currentIncome;const should=(direction as any).shouldIncome;setCurrentIncome(Array.isArray(current)?current:current?[current]:[]);setShouldIncome(Array.isArray(should)?should:should?[should]:[])}},[direction])
 async function save(){setSaving(true);try{await saveDirection({lifeDirection:direction?.lifeDirection??'',idealSelf:direction?.idealSelf??'',weeklyFocus:direction?.weeklyFocus??[],values:direction?.values??[],currentIncome,shouldIncome});setSaved(true);setTimeout(()=>setSaved(false),2200)}catch{alert('Não foi possível salvar. Tente novamente.')}finally{setSaving(false)}}
 return <div className="page page-wide fade-in">
  <header style={{marginBottom:28}}><span className="eyebrow">DINHEIRO • TRABALHO • OPORTUNIDADES</span><h1 className="page-title" style={{marginBottom:6}}>Fontes de renda</h1><p style={{color:'var(--text-2)',maxWidth:700}}>Uma visão simples do que já gera dinheiro e do que você quer desenvolver.</p></header>
  {loading?<p>Carregando…</p>:<div className="card" style={{padding:22}}>
   <div style={{fontSize:'.72rem',color:'var(--purple)',fontWeight:700,letterSpacing:'.08em',marginBottom:22}}>💰 FOCO DE RECEITA</div>
   <TagList title="💰 O QUE ESTÁ ME GERANDO DINHEIRO HOJE" hint="Fontes de renda atuais. Clareza sobre o que já funciona é o ponto de partida." placeholder="Ex: Trading PETR4, freela de design..." color="#4ade80" values={currentIncome} onChange={setCurrentIncome}/>
   <div style={{borderTop:'1px solid var(--border)',paddingTop:22}}>
    <TagList title="🚀 O QUE DEVERIA ESTAR GERANDO" hint="Oportunidades que você ainda não explorou ou está deixando na mesa. O que falta para ativar?" placeholder="Ex: Operar conta real, escalar estratégia..." color="#f59e0b" values={shouldIncome} onChange={setShouldIncome}/>
   </div>
   <button className="btn btn-primary" onClick={save} disabled={saving}>{saved?'✓ Salvo!':saving?'Salvando…':'Salvar alterações'}</button>
   {error&&<p style={{color:'var(--red)',fontSize:'.8rem'}}>{error}</p>}
  </div>}
 </div>
}
