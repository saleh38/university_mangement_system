const express = require('express');
const router  = express.Router();
const db      = require('../db');

router.get('/', async (req, res) => {
  const [rows] = await db.query('SELECT * FROM departments ORDER BY name');
  res.json(rows);
});

router.post('/', async (req, res) => {
  const { name, code } = req.body;
  const [result] = await db.query(
    'INSERT INTO departments (name, code) VALUES (?, ?)', [name, code]
  );
  res.status(201).json({ id: result.insertId, message: 'Department created' });
});

router.put('/:id', async (req, res) => {
  const { name, code } = req.body;
  await db.query('UPDATE departments SET name=?, code=? WHERE id=?', [name, code, req.params.id]);
  res.json({ message: 'Department updated' });
});

router.delete('/:id', async (req, res) => {
  await db.query('DELETE FROM departments WHERE id = ?', [req.params.id]);
  res.json({ message: 'Department deleted' });
});

module.exports = router;
