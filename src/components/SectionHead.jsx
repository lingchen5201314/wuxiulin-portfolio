export default function SectionHead({ index, title, en }) {
  return (
    <div className="sec-head">
      <span className="sec-head__index">{index}</span>
      <h2 className="sec-head__title">{title}</h2>
      <span className="sec-head__en">{en}</span>
    </div>
  );
}
