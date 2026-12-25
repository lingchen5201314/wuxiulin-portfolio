import { projects } from "../data/site";
import { ArrowUpRight } from "./Icons";
import Reveal, { useInView } from "./Reveal";
import SectionHead from "./SectionHead";
import "../styles/projects.css";

function WorkItem({ project }) {
  const [ref, inView] = useInView({ threshold: 0.1 });

  const spanClass =
    project.span === "half"
      ? "work-item--half"
      : project.span === "half-offset"
        ? "work-item--half work-item--offset"
        : "";

  return (
    <article ref={ref} className={`work-item ${spanClass} reveal ${inView ? "is-in" : ""}`}>
      <a className="work-item__link" href="#work" aria-label={project.title}>
        <div className="work-item__head">
          <span className="work-item__index">{project.index}</span>
          <h3 className="work-item__title">{project.title}</h3>
          <span className="work-item__role">
            {project.role} <i>/</i> {project.year}
          </span>
        </div>

        <div className="work-item__media" style={{ aspectRatio: project.ratio }}>
          <img src={project.image} alt={project.title} loading="lazy" />
          <span className="work-item__badge">
            VIEW CASE
            <ArrowUpRight />
          </span>
        </div>

        <div className="work-item__foot">
          <p className="work-item__desc">{project.desc}</p>
          <ul className="work-item__tags">
            {project.tags.map((tag) => (
              <li key={tag} className="work-item__tag">
                {tag}
              </li>
            ))}
          </ul>
        </div>
      </a>
    </article>
  );
}

export default function Projects() {
  return (
    <section className="work" id="work">
      <div className="container">
        <Reveal>
          <SectionHead index="02" title="精选项目" en="SELECTED WORK" />
        </Reveal>

        <Reveal className="work__intro" delay={60}>
          <p className="work__statement">
            四个项目，四种不同的<b>尺度</b>：从一个界面的状态，到一整套品牌的语气。
          </p>
          <span className="work__count">04 PROJECTS / 2023 — 2025</span>
        </Reveal>

        <div className="work__list">
          {projects.map((project) => (
            <WorkItem key={project.index} project={project} />
          ))}
        </div>

        <a className="work__more" href="#contact">
          <span>还有更多项目，聊的时候给你看</span>
          <span className="work__more-line" />
          <ArrowUpRight />
        </a>
      </div>
    </section>
  );
}
