const express = require('express');
const router = express.Router();
const pool = require('../db/pool');

const QUADRANTS = ['عاجل ومهم', 'مهم غير عاجل', 'عاجل غير مهم', 'لا عاجل ولا مهم'];
const STATUSES = ['لم تبدأ', 'قيد التنفيذ', 'منتهية'];

// GET /api/tasks - كل المهام (مع فلاتر اختيارية: quadrant, status, project)
router.get('/', async (req, res) => {
    try {
        const { quadrant, status, project } = req.query;
        const conditions = [];
        const values = [];

        if (quadrant) {
            values.push(quadrant);
            conditions.push(`quadrant = $${values.length}`);
        }
        if (status) {
            values.push(status);
            conditions.push(`status = $${values.length}`);
        }
        if (project) {
            values.push(project);
            conditions.push(`project = $${values.length}`);
        }

        const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
        const { rows } = await pool.query(
            `SELECT * FROM tasks ${where} ORDER BY due_date ASC NULLS LAST, created_at DESC`,
            values
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/tasks/:id - مهمة واحدة
router.get('/:id', async (req, res) => {
    try {
        const { rows } = await pool.query('SELECT * FROM tasks WHERE id = $1', [req.params.id]);
        if (!rows.length) return res.status(404).json({ error: 'المهمة غير موجودة' });
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/tasks - إنشاء مهمة جديدة
router.post('/', async (req, res) => {
    try {
        const { title, quadrant, status, project, due_date, notes } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({ error: 'عنوان المهمة مطلوب' });
        }
        if (quadrant && !QUADRANTS.includes(quadrant)) {
            return res.status(400).json({ error: 'قيمة الربع غير صحيحة' });
        }
        if (status && !STATUSES.includes(status)) {
            return res.status(400).json({ error: 'قيمة الحالة غير صحيحة' });
        }

        const { rows } = await pool.query(
            `INSERT INTO tasks (title, quadrant, status, project, due_date, notes)
             VALUES ($1, COALESCE($2, 'عاجل ومهم'), COALESCE($3, 'لم تبدأ'), $4, $5, $6)
             RETURNING *`,
            [title.trim(), quadrant, status, project || 'أخرى', due_date || null, notes || null]
        );
        res.status(201).json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUT /api/tasks/:id - تحديث مهمة
router.put('/:id', async (req, res) => {
    try {
        const { title, quadrant, status, project, due_date, notes } = req.body;

        if (quadrant && !QUADRANTS.includes(quadrant)) {
            return res.status(400).json({ error: 'قيمة الربع غير صحيحة' });
        }
        if (status && !STATUSES.includes(status)) {
            return res.status(400).json({ error: 'قيمة الحالة غير صحيحة' });
        }

        const { rows } = await pool.query(
            `UPDATE tasks SET
                title = COALESCE($1, title),
                quadrant = COALESCE($2, quadrant),
                status = COALESCE($3, status),
                project = COALESCE($4, project),
                due_date = $5,
                notes = COALESCE($6, notes)
             WHERE id = $7
             RETURNING *`,
            [title, quadrant, status, project, due_date || null, notes, req.params.id]
        );

        if (!rows.length) return res.status(404).json({ error: 'المهمة غير موجودة' });
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE /api/tasks/:id - حذف مهمة
router.delete('/:id', async (req, res) => {
    try {
        const { rows } = await pool.query('DELETE FROM tasks WHERE id = $1 RETURNING id', [req.params.id]);
        if (!rows.length) return res.status(404).json({ error: 'المهمة غير موجودة' });
        res.status(204).send();
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
