import { Link } from 'react-router-dom'

const areas = [
  { icon: '◈', name: 'Carreira e finanças', goal: 'Construir patrimônio e avançar na independência financeira.', items: ['Evoluir a consistência no trading', 'Ampliar capital financiado', 'Manter foco no crescimento patrimonial'] },
  { icon: '⌁', name: 'Saúde e corpo', goal: 'Ganhar força, saúde e evolução física sustentável.', items: ['Manter musculação consistente', 'Buscar evolução em direção aos 80 kg', 'Cuidar da recuperação e do condicionamento'] },
  { icon: '文', name: 'Desenvolvimento pessoal', goal: 'Aprender, ampliar repertório e ganhar autonomia.', items: ['Desenvolver inglês para viagens e conversação', 'Considerar iniciar espanhol', 'Manter curiosidade e aprendizado contínuo'] },
  { icon: '✈', name: 'Experiências e viagens', goal: 'Conhecer lugares e viver experiências marcantes.', items: ['Planejar uma viagem à Patagônia', 'Explorar novos destinos e trilhas', 'Fazer dos 30 anos uma experiência especial'] },
  { icon: '♡', name: 'Relacionamentos e vida social', goal: 'Cultivar conexões e ampliar a vida fora do trabalho.', items: ['Conhecer pessoas novas', 'Sair mais e criar oportunidades de convivência', 'Dedicar tempo a amigos e família'] },
  { icon: '✦', name: 'Hobbies e lazer', goal: 'Ter atividades que tragam prazer, desafio e equilíbrio.', items: ['Experimentar tênis, futvôlei ou artes marciais', 'Reservar espaço para trilhas e atividades ao ar livre'] },
]

export default function Planejamento() {
  return <div className="page page-wide fade-in planning-page">
    <div className="page-kicker"><Link to="/">Central de comando</Link><span>/</span> Planejamento de vida</div>
    <header className="planning-hero"><span className="eyebrow">VISÃO • ESCOLHAS • AÇÃO</span><h1>Planejamento de vida</h1><p>Um lugar para transformar sua visão de futuro em prioridades, metas e projetos concretos.</p><div className="north-star"><span className="eyebrow">MINHA DIREÇÃO</span><strong>Viver de trading e viajar o mundo.</strong><small>Construir liberdade para escolher como viver, trabalhar e explorar o mundo.</small></div></header>
    <section className="planning-year"><div><span className="eyebrow">PLANO ANUAL</span><h2>2027 <span className="draft-label">Ponto de partida</span></h2><p>Uma primeira organização das prioridades já conversadas. Tudo aqui deve poder ser ajustado conforme o ano evoluir.</p></div><div className="year-priority"><span>PRIORIDADE CENTRAL</span><strong>Liberdade financeira com qualidade de vida.</strong></div></section>
    <section className="areas-section"><div className="section-heading"><div><span className="eyebrow">VISÃO POR ÁREA</span><h2>As áreas da minha vida</h2></div><span className="section-note">6 áreas para acompanhar</span></div><div className="area-grid">{areas.map((area, index) => <article className="area-card" key={area.name}><div className="area-card-top"><span className="area-icon">{area.icon}</span><span className="area-number">{String(index + 1).padStart(2, '0')}</span></div><h3>{area.name}</h3><p>{area.goal}</p><ul>{area.items.map(item => <li key={item}>{item}</li>)}</ul></article>)}</div></section>
    <section className="planning-roadmap"><div className="section-heading"><div><span className="eyebrow">DO PLANO À EXECUÇÃO</span><h2>Como vamos organizar</h2></div></div><div className="roadmap-grid"><div><span>01</span><strong>Objetivos anuais</strong><p>O que quero ter alcançado até o fim de 2027.</p></div><div><span>02</span><strong>Metas trimestrais</strong><p>Resultados mensuráveis para manter o ano no rumo.</p></div><div><span>03</span><strong>Projetos</strong><p>Iniciativas que tornam as metas possíveis.</p></div><div><span>04</span><strong>Ações e hábitos</strong><p>O que entra na rotina e no acompanhamento semanal.</p></div></div></section>
    <p className="planning-footnote">Esta é a estrutura inicial do planejamento. A edição, persistência e importação do conteúdo completo do Notion entram na próxima etapa, após validação das regras do Firebase.</p>
  </div>
}
