import { useCallback, useEffect, useState } from 'react';
import { createStudent, deleteStudent, exportUrl, getStats, listStudents, updateStudent } from './api';
import IdCard, { toneFor } from './components/IdCard.jsx';
import { StudentDetail, StudentForm } from './components/Drawer.jsx';

export default function App() {
  const [result, setResult] = useState({ data: [], total: 0, pages: 1 });
  const [stats, setStats] = useState({ total: 0, byCourse: [], byYear: [] });
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [course, setCourse] = useState('');
  const [year, setYear] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [panel, setPanel] = useState(null); // {type:'view'|'form', student}
  const [toDelete, setToDelete] = useState(null);
  const [toast, setToast] = useState('');

  useEffect(() => {
    const t = setTimeout(() => { setQuery(search); setPage(1); }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const [r, s] = await Promise.all([listStudents({ search: query, course, year, page }), getStats()]);
      setResult(r); setStats(s);
    } catch (e) { setError(e.message || 'Could not reach the server'); }
    finally { setLoading(false); }
  }, [query, course, year, page]);

  useEffect(() => { load(); }, [load]);

  const flash = (m) => { setToast(m); setTimeout(() => setToast(''), 2500); };
  const pick = (setter) => (v) => { setter(v); setPage(1); };
  const courses = stats.byCourse.map((c) => c.course);
  const hasFilter = query || course || year;

  const save = async (values) => {
    if (panel.student) { await updateStudent(panel.student.id, values); flash('Changes saved'); }
    else { await createStudent(values); flash('Student added'); }
    setPanel(null); load();
  };

  const confirmDelete = async () => {
    try { await deleteStudent(toDelete.id); flash('Student deleted'); setPanel(null); setToDelete(null); load(); }
    catch (e) { setError(e.message); setToDelete(null); }
  };

  return (
    <div className="shell">
      <nav className="rail" aria-label="Filters">
        <div className="brand"><span className="mark">C</span><span>Campus<br />Desk</span></div>

        <p className="rail-title">Courses</p>
        <button className={`rail-item ${course === '' ? 'on' : ''}`} onClick={() => pick(setCourse)('')}>
          <span>All students</span><b>{stats.total}</b>
        </button>
        {stats.byCourse.map((c) => (
          <button key={c.course} className={`rail-item ${course === c.course ? 'on' : ''}`} onClick={() => pick(setCourse)(c.course)}>
            <i style={{ background: toneFor(c.course) }} /><span>{c.course}</span><b>{c.count}</b>
          </button>
        ))}

        <p className="rail-title">Year</p>
        <div className="years">
          <button className={year === '' ? 'on' : ''} onClick={() => pick(setYear)('')}>All</button>
          {[1, 2, 3, 4].map((y) => (
            <button key={y} className={String(y) === year ? 'on' : ''} onClick={() => pick(setYear)(String(y))}>
              {y}<small>{stats.byYear.find((b) => b.year === y)?.count || 0}</small>
            </button>
          ))}
        </div>
      </nav>

      <main>
        <div className="topbar">
          <input type="search" placeholder="Find a student by name, email or roll number" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search students" />
          <a className="btn ghost" href={exportUrl({ search: query, course, year })}>Export CSV</a>
          <button className="btn primary" onClick={() => setPanel({ type: 'form', student: null })}>Add student</button>
        </div>

        <h1>{course || 'All students'}{year && <span> · Year {year}</span>}</h1>
        <p className="muted">{result.total} {result.total === 1 ? 'student' : 'students'} shown</p>

        {error && <p className="banner error">{error}. Check that the backend is running and the database is connected.</p>}

        {loading && !result.data.length ? <p className="empty">Loading students…</p>
          : result.data.length ? <div className="cards">{result.data.map((s) => <IdCard key={s.id} student={s} onOpen={(st) => setPanel({ type: 'view', student: st })} />)}</div>
          : <p className="empty">{hasFilter ? 'No students match these filters. Clear a filter or try another search.' : 'No students yet. Add the first one to get started.'}</p>}

        {result.pages > 1 && (
          <nav className="pager" aria-label="Pagination">
            <button className="btn small ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
            <span>Page {page} of {result.pages}</span>
            <button className="btn small ghost" disabled={page >= result.pages} onClick={() => setPage(page + 1)}>Next</button>
          </nav>
        )}
      </main>

      {panel?.type === 'view' && <StudentDetail student={panel.student} onClose={() => setPanel(null)} onEdit={(s) => setPanel({ type: 'form', student: s })} onDelete={setToDelete} />}
      {panel?.type === 'form' && <StudentForm student={panel.student} courses={courses} onSubmit={save} onClose={() => setPanel(null)} />}

      {toDelete && (
        <div className="scrim center" role="alertdialog" aria-modal="true">
          <div className="confirm">
            <h2>Delete {toDelete.first_name} {toDelete.last_name}?</h2>
            <p className="muted">This removes the record permanently.</p>
            <div className="actions">
              <button className="btn ghost" onClick={() => setToDelete(null)}>Keep student</button>
              <button className="btn danger solid" onClick={confirmDelete}>Delete student</button>
            </div>
          </div>
        </div>
      )}
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}
