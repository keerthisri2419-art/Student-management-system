const BASE = `${import.meta.env.VITE_API_URL || ''}/api/students`;

async function request(url, options) {
  const res = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(body.message || 'Request failed');
    err.fieldErrors = body.errors || {};
    throw err;
  }
  return body;
}

export const listStudents = ({ search = '', course = '', year = '', page = 1, limit = 12 }) =>
  request(`${BASE}?${new URLSearchParams({ search, course, year, page, limit })}`);
export const getStats = () => request(`${BASE}/stats`);
export const exportUrl = ({ search = '', course = '', year = '' }) =>
  `${BASE}/export?${new URLSearchParams({ search, course, year })}`;
export const createStudent = (data) => request(BASE, { method: 'POST', body: JSON.stringify(data) });
export const updateStudent = (id, data) => request(`${BASE}/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteStudent = (id) => request(`${BASE}/${id}`, { method: 'DELETE' });
