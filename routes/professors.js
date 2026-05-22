const express = require('express');
const router  = express.Router();
const db      = require('../db');

router.get('/', async (req, res) => {
  const [rows] = await db.query(`
    SELECT p.*, d.name AS department_name
    FROM professors p
    LEFT JOIN departments d ON p.department_id = d.id
    ORDER BY p.id DESC
  `);
  res.json(rows);
});

router.get('/:id', async (req, res) => {
  const [rows] = await db.query(
    `SELECT p.*, d.name AS department_name
     FROM professors p
     LEFT JOIN departments d ON p.department_id = d.id
     WHERE p.id = ?`, [req.params.id]
  );
  if (!rows.length) return res.status(404).json({ error: 'Not found' });
  res.json(rows[0]);
});

router.post('/', async (req, res) => {
  const { first_name, last_name, email, phone, department_id, specialization } = req.body;
  const [result] = await db.query(
    `INSERT INTO professors (first_name, last_name, email, phone, department_id, specialization)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [first_name, last_name, email, phone || null, department_id || null, specialization || null]
  );
  res.status(201).json({ id: result.insertId, message: 'Professor created' });
});

router.put('/:id', async (req, res) => {
  const { first_name, last_name, email, phone, department_id, specialization } = req.body;
  await db.query(
    `UPDATE professors SET first_name=?, last_name=?, email=?, phone=?,
     department_id=?, specialization=? WHERE id=?`,
    [first_name, last_name, email, phone || null, department_id || null, specialization || null, req.params.id]
  );
  res.json({ message: 'Professor updated' });
});

router.delete('/:id', async (req, res) => {
  await db.query('DELETE FROM professors WHERE id = ?', [req.params.id]);
  res.json({ message: 'Professor deleted' });
});

module.exports = router;
