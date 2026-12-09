import { SECTIONS } from '../constants/sections'
export default function SectionNav({ onNavigate }) {
  return (
    <nav className="section-nav">
      {SECTIONS.map((s) => (
        <button key={s} type="button" onClick={() => onNavigate(s)}>{s}</button>
      ))}
    </nav>
  )
}
