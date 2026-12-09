import { useState } from 'react';
import { toneFor } from './IdCard.jsx';

const EMPTY = { roll_no: '', first_name: '', last_name: '', email: '', phone: '', course: '', year: 1, dob: '', address: '' };

export function StudentDetail({ student: s, onEdit, onDelete, onClose }) {
  const rows = [['Email', s.email], ['Phone', s.phone], ['Date of birth', s.dob], ['Address', s.address]];
  return (
    <Panel onClose={onClose} title="Student profile">
      <div className="profile" style={{ '--tone': toneFor(s.course) }}>
        <span className="photo big" aria-hidden="true">{s.first_name[0]}{s.last_name[0]}</span>
        <h3>{s.first_name} {s.last_name}</h3>
        <p className="muted">{s.roll_no} · Year {s.year}</p>
        <p className="chip">{s.course}</p>
      </div>
      <dl>
        {rows.map(([k, v]) => (<div key={k}><dt>{k}</dt><dd>{v || 'Not provided'}</dd></div>))}
      </dl>
      <div className="actions">
        <button className="btn danger" onClick={() => onDelete(s)}>Delete</button>
        <button className="btn primary" onClick={() => onEdit(s)}>Edit details</button>
      </div>
    </Panel>
  );
}

export function StudentForm({ student, courses, onSubmit, onClose }) {
  const [values, setValues] = useState(student ? { ...EMPTY, ...student, dob: student.dob?.slice(0, 10) || '' } : EMPTY);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const set = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true); setErrors({}); setFormError('');
    try { await onSubmit(values); }
    catch (err) { setErrors(err.fieldErrors || {}); setFormError(err.message); setSaving(false); }
  };

  const field = (name, label, props = {}) => (
    <label className={`field ${errors[name] ? 'has-error' : ''}`}>
      <span>{label}</span>
      <input name={name} value={values[name] ?? ''} onChange={set} {...props} />
      {errors[name] && <small>{errors[name]}</small>}
    </label>
  );

  return (
    <Panel onClose={onClose} title={student ? 'Edit student' : 'New student'}>
      <form onSubmit={submit} noValidate>
        {formError && <p className="banner error">{formError}</p>}
        {field('roll_no', 'Roll number', { placeholder: 'CS2304', autoFocus: true })}
        {field('first_name', 'First name')}
        {field('last_name', 'Last name')}
        {field('email', 'Email', { type: 'email' })}
        {field('phone', 'Phone (10 digits)', { inputMode: 'numeric', maxLength: 10 })}
        <label className={`field ${errors.course ? 'has-error' : ''}`}>
          <span>Course</span>
          <input name="course" list="course-list" value={values.course} onChange={set} placeholder="Pick one or type a new course" />
          <datalist id="course-list">{courses.map((c) => <option key={c} value={c} />)}</datalist>
          {errors.course && <small>{errors.course}</small>}
        </label>
        <label className="field">
          <span>Year of study</span>
          <select name="year" value={values.year} onChange={set}>
            {[1, 2, 3, 4].map((y) => <option key={y} value={y}>Year {y}</option>)}
          </select>
          {errors.year && <small>{errors.year}</small>}
        </label>
        {field('dob', 'Date of birth', { type: 'date' })}
        {field('address', 'Address')}
        <div className="actions">
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn primary" disabled={saving}>{saving ? 'Saving…' : student ? 'Save changes' : 'Add student'}</button>
        </div>
      </form>
    </Panel>
  );
}

function Panel({ title, onClose, children }) {
  return (
    <div className="scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={title}>
        <header><h2>{title}</h2><button className="icon-btn" onClick={onClose} aria-label="Close panel">✕</button></header>
        {children}
      </aside>
    </div>
  );
}
