const express = require('express');
const pool = require('../db');
const router = express.Router();

const FIELDS = ['roll_no', 'first_name', 'last_name', 'email', 'phone', 'course', 'year', 'dob', 'address'];

function validate(b) {
  const errors = {};
  if (!b.roll_no?.trim()) errors.roll_no = 'Roll number is required';
  if (!b.first_name?.trim()) errors.first_name = 'First name is required';
  if (!b.last_name?.trim()) errors.last_name = 'Last name is required';
  if (!/^\S+@\S+\.\S+$/.test(b.email || '')) errors.email = 'Enter a valid email address';
  if (b.phone && !/^\d{10}$/.test(b.phone)) errors.phone = 'Phone must be 10 digits';
  if (!b.course?.trim()) errors.course = 'Course is required';
  const y = Number(b.year);
  if (!Number.isInteger(y) || y < 1 || y > 4) errors.year = 'Year must be between 1 and 4';
  return errors;
}

const clean = (b) => FIELDS.map((f) => {
  const v = typeof b[f] === 'string' ? b[f].trim() : b[f];
  return v === '' || v === undefined ? null : v;
});

function handleDbError(err, res) {
  if (err.code === 'ER_DUP_ENTRY') {
    const field = err.message.includes('email') ? 'email' : 'roll_no';
    return res.status(409).json({ message: 'Already in use', errors: { [field]: `This ${field === 'email' ? 'email' : 'roll number'} already exists` } });
  }
  console.error(err);
  res.status(500).json({ message: 'Something went wrong on the server' });
}

function buildFilter({ search = '', course = '', year = '' }) {
  const where = [];
  const params = [];
  if (search.trim()) {
    where.push('(first_name LIKE ? OR last_name LIKE ? OR CONCAT(first_name, " ", last_name) LIKE ? OR email LIKE ? OR roll_no LIKE ?)');
    const q = `%${search.trim()}%`;
    params.push(q, q, q, q, q);
  }
  if (course) { where.push('course = ?'); params.push(course); }
  if (year) { where.push('year = ?'); params.push(Number(year)); }
  return { clause: where.length ? `WHERE ${where.join(' AND ')}` : '', params };
}

const csvCell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;

// GET /api/students/stats  -> counts per course and per year
router.get('/stats', async (_req, res) => {
  try {
    const [byCourse] = await pool.query('SELECT course, COUNT(*) AS count FROM students GROUP BY course ORDER BY course');
    const [byYear] = await pool.query('SELECT year, COUNT(*) AS count FROM students GROUP BY year ORDER BY year');
    res.json({ total: byCourse.reduce((n, r) => n + r.count, 0), byCourse, byYear });
  } catch (err) { handleDbError(err, res); }
});

// GET /api/students/export -> CSV of the current filter
router.get('/export', async (req, res) => {
  try {
    const { clause, params } = buildFilter(req.query);
    const [rows] = await pool.query(`SELECT * FROM students ${clause} ORDER BY roll_no`, params);
    const head = ['Roll no', 'First name', 'Last name', 'Email', 'Phone', 'Course', 'Year', 'DOB', 'Address'];
    const lines = [head.map(csvCell).join(',')].concat(
      rows.map((r) => [r.roll_no, r.first_name, r.last_name, r.email, r.phone, r.course, r.year, r.dob, r.address].map(csvCell).join(','))
    );
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="students.csv"');
    res.send(lines.join('\n'));
  } catch (err) { handleDbError(err, res); }
});

// GET /api/students?search=&course=&year=&page=1&limit=12
router.get('/', async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 12, 1), 50);
    const { clause, params } = buildFilter(req.query);

    const [[{ total }]] = await pool.query(`SELECT COUNT(*) AS total FROM students ${clause}`, params);
    const [rows] = await pool.query(
      `SELECT * FROM students ${clause} ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`,
      [...params, limit, (page - 1) * limit]
    );
    res.json({ data: rows, total, page, pages: Math.max(Math.ceil(total / limit), 1) });
  } catch (err) { handleDbError(err, res); }
});

router.get('/courses', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT DISTINCT course FROM students ORDER BY course');
    res.json(rows.map((r) => r.course));
  } catch (err) { handleDbError(err, res); }
});

router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM students WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Student not found' });
    res.json(rows[0]);
  } catch (err) { handleDbError(err, res); }
});

router.post('/', async (req, res) => {
  const errors = validate(req.body);
  if (Object.keys(errors).length) return res.status(400).json({ message: 'Check the highlighted fields', errors });
  try {
    const [result] = await pool.query(`INSERT INTO students (${FIELDS.join(', ')}) VALUES (?)`, [clean(req.body)]);
    const [rows] = await pool.query('SELECT * FROM students WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) { handleDbError(err, res); }
});

router.put('/:id', async (req, res) => {
  const errors = validate(req.body);
  if (Object.keys(errors).length) return res.status(400).json({ message: 'Check the highlighted fields', errors });
  try {
    const [result] = await pool.query(
      `UPDATE students SET ${FIELDS.map((f) => `${f} = ?`).join(', ')} WHERE id = ?`,
      [...clean(req.body), req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ message: 'Student not found' });
    const [rows] = await pool.query('SELECT * FROM students WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) { handleDbError(err, res); }
});

router.delete('/:id', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM students WHERE id = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: 'Student not found' });
    res.json({ message: 'Student deleted' });
  } catch (err) { handleDbError(err, res); }
});

module.exports = router;
