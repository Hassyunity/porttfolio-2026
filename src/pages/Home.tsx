import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight, Linkedin, Github, Instagram } from 'lucide-react';
import '../assets/styles/Home.css';
import '../assets/styles/PanoViewer.css';
import myPhoto from '../assets/images/pdp2.png';
import rubyLogo from "../assets/images/logos/ruby.png";
import react from "../assets/images/skills/react.png";
import vps from "../assets/images/skills/vps.png";
import postgres from "../assets/images/skills/PostgreSQL.png";
import ci from "../assets/images/skills/CICD.png";
import node from "../assets/images/skills/Node.png";
import make from "../assets/images/skills/auto.png";
import docker from "../assets/images/skills/docker.png";
import app from "../assets/images/skills/app.jpeg";
import ia from "../assets/images/skills/ia.png";
import panoImg from '../assets/images/virtuel.jpg'; // photo équirectangulaire 2:1
import PanoViewer from '../components/PanoViewer';
import { PROJECTS, SERVICES, formatPrice, } from '../data/portfolio';

type Skill = {
  name: string;
  category: string;
  logo: string;
};

const skills: Skill[] = [
  { name: 'Ruby on Rails', category: 'Backend', logo: rubyLogo },
  { name: 'React', category: 'Interface', logo: react },
  { name: 'VPS', category: 'Infrastructure', logo: vps },
  { name: 'PostgreSQL', category: 'Base de données', logo: postgres },
  { name: 'CI / CD', category: 'Déploiement', logo: ci },
  { name: 'Node.js', category: 'Backend', logo: node },
  { name: 'n8n / Make', category: 'Automatisation', logo: make },
  { name: 'Docker', category: 'Conteneurs', logo: docker },
  { name: 'Google Apps Script', category: 'Automatisation', logo: app },
  { name: 'Intelligence artificielle', category: 'IA & agents', logo: ia },
];

const education = [
  ['2020-2023', 'Bacc +3', 'Diplôme de Licence en développement informatique']
];

const experience = [
  ['2021 – Mars 2025', 'Developpeur et Testeur', 'Développement de microservices back-end, intégration avec l’équipe front-end, tests automatisés et collaboration avec les utilisateurs en méthodologie Agile (Scrum)'],
  ['Mai 2026 –   sept 2026', 'Chief Technology Officer', 'Coordination des équipes techniques et gestion des données de l’entreprise.'],
  [' Depuis sept 2026', 'Co-fondateur & CTO', 'Developpeur Fullstack, Coordination des équipes et responsable technique.'],
];

const Home = () => {
  const location = useLocation();
  const [projectFilter, setProjectFilter] = useState('All');
  const [selectedProjectTitle, setSelectedProjectTitle] = useState(PROJECTS[0]?.title ?? '');

  useEffect(() => {
    if (location.hash) {
      const target = document.querySelector(location.hash);
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [location.hash]);

  const filteredProjects = PROJECTS.filter((project) => {
    if (projectFilter === 'All') return true;
    const category = project.category.toLowerCase();
    if (projectFilter === 'App') return /app|assistant|saas|plateforme|mobile/.test(category);
    if (projectFilter === 'Dashboard') return /dashboard|rh|e-commerce|stats|gestion/.test(category);
    return /web|site|e-commerce|full-stack|social/.test(category);
  });

  useEffect(() => {
    if (!filteredProjects.find(project => project.title === selectedProjectTitle)) {
      setSelectedProjectTitle(filteredProjects[0]?.title ?? '');
    }
  }, [filteredProjects, selectedProjectTitle]);

  const selectedProject = filteredProjects.find((project) => project.title === selectedProjectTitle) ?? filteredProjects[0];

  return (
  <div className="portfolio-home">
    <section className="hero-section" id="home">
      <div className="hero-copy rise">
        <h1>
          <span className="ruby-title"><img className="ruby-logo" src={rubyLogo} alt="Ruby on Rails" />Developpeur Ruby on Rails</span>
          <br />&amp; d&apos;automatisation
        </h1>
        <p className="hero-lead"> Passionné par le développement web et l'automatisation des systèmes, je transforme les idées en solutions numériques innovantes. Je conçois et développe des applications web, des plateformes digitales et des systèmes automatisés pour simplifier les processus, améliorer les performances et répondre aux besoins des entreprises.</p>
        <a className="primary-cta" href="mailto:hassy@kafecode-360.com">Download CV <ArrowUpRight size={14} /></a>
        <div className="hero-socials">
          <a href="https://www.linkedin.com/in/tsihoarana-hassy-b8349020b/s" aria-label="LinkedIn"><Linkedin size={14} /></a>
          <a href="https://github.com" aria-label="GitHub"><Github size={14} /></a>
          <a href="https://instagram.com" aria-label="Instagram"><Instagram size={14} /></a>
        </div>
      </div>

      <div className="hero-portrait rise">
        <div className="portrait-frame">
          <img src={myPhoto} alt="Portrait de Hassy Tsihoarana" fetchPriority="high" />
        </div>
      </div>

      <div className="hero-stats">
        <div className="rating-card">
          <strong>Git Hub</strong>
          <span>75 reportoires ★★★★★</span>
        </div>
        <div className="stat"><strong>04+</strong><span>D'année<br /> d'experience</span></div>
        <div className="stat"><strong>10+</strong><span>Projets<br />Pro realisée</span></div>
        <div className="stat"><strong>5+</strong><span>Satisfactions<br />clients</span></div>
      </div>
    </section>

    <section className="showcase-section section-light" id="services">
      <div className="section-heading">
        <p className="section-kicker">What I do</p>
        <h2>My Services</h2>
        <p>Donner vie à vos idées grâce à des solutions sur mesure et centrées sur l’utilisateur.</p>
      </div>
      <div className="service-grid">
        {SERVICES.map((service, index) => {
          const mainPlans = service.plans.filter(plan => !plan.subscription);
          const pricedPlans = mainPlans.filter(plan => plan.price !== null);
          const cheapest = pricedPlans.length
            ? Math.min(...pricedPlans.map(plan => plan.price as number))
            : null;
          const priceText = cheapest !== null
            ? `À partir de ${formatPrice({ price: cheapest })}`
            : formatPrice(mainPlans[0] ?? { price: null });
          const is360 = /360/.test(service.name);
          return (
            <article className="service-card" key={service.name}>
              <div className="card-top">
                <strong>{String(index + 1).padStart(2, '0')}. <span>{service.name}</span></strong>
                <ArrowUpRight size={18} />
              </div>
              <p>{service.tagline}</p>

              {is360 ? (
                <div className="service-card-image service-card-pano">
                  <PanoViewer src={panoImg} height="100%" />
                  <span className="pano-hint">360° · glissez ou scrollez</span>
                </div>
              ) : (
                <img className="service-card-image" src={service.image} alt={service.name} />
              )}

              <span className="service-card-detail">{priceText}</span>
              <Link className="service-card-link" to="/contact">
                Demander une estimation <ArrowUpRight size={14} />
              </Link>
            </article>
          );
        })}
      </div>
    </section>

    <section className="showcase-section work-section section-dark" id="work">
      <div className="section-heading">
        <p className="section-kicker">Selected work</p>
        <h2>Mes Réalisations</h2>
        <p>Présentation de Conceptions Réfléchies Créées pour un Impact Réel</p>
      </div>
      <div className="project-filters" aria-label="Filtres des projets">
        {['All', 'App', 'Dashboard', 'Web'].map((filter) => (
          <button
            type="button"
            key={filter}
            className={projectFilter === filter ? 'active' : ''}
            aria-pressed={projectFilter === filter}
            onClick={() => setProjectFilter(filter)}
          >
            {filter}
          </button>
        ))}
      </div>
      <div className="work-projects-layout">
        {selectedProject && (
          <article className="work-project-detail" key={selectedProject.title}>
            <div className={`work-project-cover ${selectedProject.image ? '' : 'is-generated'}`}>
              {selectedProject.image
                ? <img src={selectedProject.image} alt={`Aperçu de ${selectedProject.title}`} />
                : <strong aria-hidden="true">{selectedProject.wordmark ?? selectedProject.title}</strong>}
            </div>
            <div className="work-project-info">
              <div className="work-project-meta">
                <span>{selectedProject.category}</span>
                {selectedProject.year && <span>{selectedProject.year}</span>}
                {selectedProject.impact && <span className="work-project-impact">{selectedProject.impact}</span>}
              </div>
              <h3>{selectedProject.title}</h3>
              <p>{selectedProject.description}</p>
              <div className="work-project-tags">
                {selectedProject.tags.map((tag) => <span key={tag}>{tag}</span>)}
              </div>
              {selectedProject.link
                ? <a className="work-project-open" href={selectedProject.link} target="_blank" rel="noopener noreferrer">Voir le projet <ArrowUpRight size={15} /></a>
                : <span className="work-project-private">Projet confidentiel</span>}
            </div>
          </article>
        )}

        <ol className="work-project-list" aria-label="Liste des projets">
          {filteredProjects.map((project, index) => (
            <li key={project.title}>
              <button
                type="button"
                className={`work-project-item ${project.title === selectedProject?.title ? 'is-active' : ''}`}
                aria-pressed={project.title === selectedProject?.title}
                onClick={() => setSelectedProjectTitle(project.title)}
              >
                <span className="work-project-num">{String(index + 1).padStart(2, '0')}</span>
                <span className="work-project-name">{project.title}</span>
                <span className="work-project-cat">{project.category}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>

    <section className="showcase-section skills-section section-light" id="skills">
      <div className="section-heading">
        <p className="section-kicker">Compétences & technologies</p>
        <h2>Mes compétences</h2>
        <p>
          Les outils que je mobilise pour concevoir, automatiser et déployer des produits numériques fiables.
        </p>
      </div>
      <div className="skills-grid">
        {skills.map(({ name, logo, category }) => (
          <div className="skill" key={name}>
            <span className="skill-mark"><img src={logo} alt="" aria-hidden="true" loading="lazy" /></span>
            <span className="skill-copy"><strong>{name}</strong><small>{category}</small></span>
          </div>
        ))}
      </div>
    </section>

    <section className="showcase-section timeline-section section-dark">
      <div className="timeline-column">
        <h2>Education</h2>
        {education.map(([year, title, text]) => (
          <article className="timeline-card" key={year}><strong>{year}</strong><h3>{title}</h3><p>{text}</p></article>
        ))}
      </div>
      <div className="timeline-column">
        <h2>Experience</h2>
        {experience.map(([year, title, text]) => (
          <article className="timeline-card" key={year}><strong>{year}</strong><h3>{title}</h3><p>{text}</p></article>
        ))}
      </div>
    </section>

    <footer className="portfolio-footer">
      <Link to="/" className="footer-brand"><span>H</span></Link>
      <nav><Link to="/services">Services</Link><Link to="/projets">Portfolio</Link><Link to="/profil">About</Link><Link to="/contact">Contact</Link></nav>
      <div className="footer-socials"><a href="https://linkedin.com" aria-label="LinkedIn"><Linkedin size={14} /></a><a href="https://github.com" aria-label="GitHub"><Github size={14} /></a><a href="https://instagram.com" aria-label="Instagram"><Instagram size={14} /></a></div>
    </footer>
  </div>
  );
};

export default Home;
