const TONES = ['#0e7c86', '#e4572e', '#6a4c93', '#2a9d5c', '#c77d0a', '#2f5d9e'];

export const toneFor = (course = '') => {
  let h = 0;
  for (const ch of course) h = (h * 31 + ch.charCodeAt(0)) % TONES.length;
  return TONES[h];
};

export default function IdCard({ student: s, onOpen }) {
  const tone = toneFor(s.course);
  return (
    <button className="id-card" style={{ '--tone': tone }} onClick={() => onOpen(s)} aria-label={`Open ${s.first_name} ${s.last_name}`}>
      <span className="lanyard" aria-hidden="true" />
      <span className="band">{s.course}</span>
      <span className="photo" aria-hidden="true">{s.first_name[0]}{s.last_name[0]}</span>
      <strong className="name">{s.first_name} {s.last_name}</strong>
      <span className="roll">{s.roll_no}</span>
      <span className="meta">Year {s.year}</span>
    </button>
  );
}
