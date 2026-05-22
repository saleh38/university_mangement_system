const express = require('express');
const router  = express.Router();
const db      = require('../db');

router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT e.*,
             CONCAT(s.first_name,' ',s.last_name) AS student_name,
             c.name AS course_name, c.code AS course_code
      FROM enrollments e
      JOIN students s ON e.student_id = s.id
      JOIN courses  c ON e.course_id  = c.id
      ORDER BY e.enrolled_at DESC
    `);
    res.json(rows);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.post('/', async (req, res) => {
  try {
    const { student_id, course_id, grade } = req.body;
    const [result] = await db.query(
      'INSERT INTO enrollments (student_id, course_id, grade) VALUES (?, ?, ?)',
      [student_id, course_id, grade || null]
    );
    res.status(201).json({ id: result.insertId, message: 'Enrolled successfully' });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.put('/:id', async (req, res) => {
  try {
    let { grade } = req.body;
    grade = parseFloat(grade);
    if (isNaN(grade) || grade < 0 || grade > 100)
      return res.status(400).json({ error: 'Grade must be between 0 and 100' });
    await db.query('UPDATE enrollments SET grade=? WHERE id=?', [grade, req.params.id]);
    res.json({ message: 'Grade updated' });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM enrollments WHERE id = ?', [req.params.id]);
    res.json({ message: 'Enrollment removed' });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;