import { Icon } from "../iconMap.jsx";

export default function ProjectCard({ project, onOpen }) {
  const visibleTags = (project.primaryTags || project.tags).slice(0, 4);
  return (
    <article className="project-card">
      <div className={`project-preview accent-${project.accent || "green"}`}>
        {project.image ? (
          <img src={project.image} alt="" loading="lazy" decoding="async" />
        ) : (
          <span aria-hidden="true">{project.previewLabel || project.title.slice(0, 2).toUpperCase()}</span>
        )}
      </div>

      <div className="project-card-content">
        <span className="project-category">{project.category}</span>
        <h3>{project.title}</h3>
        {project.projectType && <span className="project-type">{project.projectType}</span>}
        <p>{project.description}</p>
        {project.proof && <p className="project-proof">{project.proof}</p>}
        <div className="tag-list" aria-label="Key technologies">
          {visibleTags.map((tag) => <span key={tag}>{tag}</span>)}
        </div>
        <button className="project-card-open" data-project={project.slug} type="button" aria-label={`View project: ${project.title}`} onClick={() => onOpen(project)}>
          View project <Icon name="ArrowUpRight" size={17} />
        </button>
      </div>
    </article>
  );
}
