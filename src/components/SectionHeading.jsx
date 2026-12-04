export default function SectionHeading({ title, subtitle, image, icon: Icon, action, as: Tag = 'h2' }) {
  return (
    <header className="section-heading">
      {image && <img src={image} alt="" loading="lazy" />}
      {!image && Icon && <span className="section-icon"><Icon size={20} aria-hidden="true" /></span>}
      <div>
        <Tag>{title}</Tag>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action}
    </header>
  );
}
