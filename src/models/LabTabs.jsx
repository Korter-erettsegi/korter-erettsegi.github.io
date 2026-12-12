import { NavLink } from 'react-router-dom';

// A „Labor” három füle: modellek, terepasztal, animációk
export default function LabTabs() {
  return (
    <div className="lab-tabs">
      <NavLink to="/modellek" end>🔬 Modellek</NavLink>
      <NavLink to="/terepasztal">⛰️ Terepasztal</NavLink>
      <NavLink to="/animaciok">🎬 Animációk</NavLink>
    </div>
  );
}
