import { OlogbonLogo } from "../../components/OlogbonLogo";

const cards = [
  {
    title: "Conversar com a Lola",
    description: "Interface inteligente para explicar a Ologbon, orientar visitantes e apoiar fluxos operacionais.",
  },
  {
    title: "Plataforma",
    description: "Camada de inteligência operacional com IA contextual, integração, digital twins e analytics.",
  },
  {
    title: "Setores",
    description: "Energia, indústria, logística, varejo operacional, saúde, governo e cidades inteligentes.",
  },
  {
    title: "Digital Twins",
    description: "Representações digitais de ambientes físicos para treinamento, simulação e decisão.",
  },
  {
    title: "IA Operacional",
    description: "Agentes especializados para orientar ações, preservar conhecimento e reduzir fricção operacional.",
  },
  {
    title: "Insights",
    description: "Métricas, rastreabilidade e melhoria contínua sobre dados gerados na operação real.",
  },
];

export default function DashboardPage() {
  return (
    <main className="dashboard-page">
      <aside className="dashboard-sidebar">
        <OlogbonLogo />
        <nav className="side-nav" aria-label="Navegação principal">
          <a className="active" href="#">Visão geral</a>
          <a href="#">Lola</a>
          <a href="#">Plataforma</a>
          <a href="#">Setores</a>
          <a href="#">Cases</a>
          <a href="#">Tecnologia</a>
        </nav>
      </aside>

      <section className="dashboard-main">
        <header className="dashboard-hero">
          <div>
            <p className="eyebrow">Ologbon Platform</p>
            <h1>Bem-vinda à camada inteligente da operação.</h1>
            <p>
              Este é o primeiro painel do protótipo. A partir daqui, a experiência pode evoluir
              para chat com a Lola, módulos da plataforma, cases, demos e integrações reais.
            </p>
          </div>
          <img src="/images/lola-login.png" alt="Lola" />
        </header>

        <div className="dashboard-grid">
          {cards.map((card) => (
            <article className="dashboard-card" key={card.title}>
              <span className="card-kicker">Ologbon</span>
              <h2>{card.title}</h2>
              <p>{card.description}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
