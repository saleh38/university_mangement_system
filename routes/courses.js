const express = require('express');
const router  = express.Router();
const db      = require('../db');

router.get('/', async (req, res) => {
  const [rows] = await db.query(`
    SELECT c.*, d.name AS department_name,
           CONCAT(p.first_name,' ',p.last_name) AS professor_name
    FROM courses c
    LEFT JOIN departments d ON c.department_id = d.id
    LEFT JOIN professors  p ON c.professor_id  = p.id
    ORDER BY c.id DESC
  `);
  res.json(rows);
});

router.get('/:id', async (req, res) => {
  const [rows] = await db.query(
    `SELECT c.*, d.name AS department_name,
            CONCAT(p.first_name,' ',p.last_name) AS professor_name
     FROM courses c
     LEFT JOIN departments d ON c.department_id = d.id
     LEFT JOIN professors  p ON c.professor_id  = p.id
     WHERE c.id = ?`, [req.params.id]
  );
  if (!rows.length) return res.status(404).json({ error: 'Not found' });
  res.json(rows[0]);
});

router.post('/', async (req, res) => {
  const { name, code, credits, department_id, professor_id } = req.body;
  const [result] = await db.query(
    `INSERT INTO courses (name, code, credits, department_id, professor_id)
     VALUES (?, ?, ?, ?, ?)`,
    [name, code, credits || 3, department_id || null, professor_id || null]
  );
  res.status(201).json({ id: result.insertId, message: 'Course created' });
});

router.put('/:id', async (req, res) => {
  const { name, code, credits, department_id, professor_id } = req.body;
  await db.query(
    `UPDATE courses SET name=?, code=?, credits=?, department_id=?, professor_id=? WHERE id=?`,
    [name, code, credits, department_id || null, professor_id || null, req.params.id]
  );
  res.json({ message: 'Course updated' });
});

router.delete('/:id', async (req, res) => {
  await db.query('DELETE FROM courses WHERE id = ?', [req.params.id]);
  res.json({ message: 'Course deleted' });
});

module.exports = router;
