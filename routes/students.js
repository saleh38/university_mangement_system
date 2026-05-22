const express = require('express');
const router  = express.Router();
const db      = require('../db');

// GET all students
router.get('/', async (req, res) => {
  const [rows] = await db.query(`
    SELECT s.*, d.name AS department_name
    FROM students s
    LEFT JOIN departments d ON s.department_id = d.id
    ORDER BY s.id DESC
  `);
  res.json(rows);
});

// GET single student
router.get('/:id', async (req, res) => {
  const [rows] = await db.query(
    `SELECT s.*, d.name AS department_name
     FROM students s
     LEFT JOIN departments d ON s.department_id = d.id
     WHERE s.id = ?`, [req.params.id]
  );
  if (!rows.length) return res.status(404).json({ error: 'Not found' });
  res.json(rows[0]);
});

// POST create student
router.post('/', async (req, res) => {
  const { first_name, last_name, email, phone, department_id, enroll_year, status } = req.body;
  const [result] = await db.query(
    `INSERT INTO students (first_name, last_name, email, phone, department_id, enroll_year, status)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [first_name, last_name, email, phone || null, department_id || null, enroll_year, status || 'active']
  );
  res.status(201).json({ id: result.insertId, message: 'Student created' });
});

// PUT update student
router.put('/:id', async (req, res) => {
  const { first_name, last_name, email, phone, department_id, enroll_year, status } = req.body;
  await db.query(
    `UPDATE students SET first_name=?, last_name=?, email=?, phone=?,
     department_id=?, enroll_year=?, status=? WHERE id=?`,
    [first_name, last_name, email, phone || null, department_id || null, enroll_year, status, req.params.id]
  );
  res.json({ message: 'Student updated' });
});

// DELETE student
router.delete('/:id', async (req, res) => {
  await db.query('DELETE FROM students WHERE id = ?', [req.params.id]);
  res.json({ message: 'Student deleted' });
});

module.exports = router;
