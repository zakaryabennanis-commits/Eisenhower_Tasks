-- مخطط قاعدة البيانات: نظام مصفوفة أيزنهاور لإدارة المهام

CREATE TABLE IF NOT EXISTS tasks (
    id SERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    quadrant VARCHAR(30) NOT NULL DEFAULT 'عاجل ومهم'
        CHECK (quadrant IN ('عاجل ومهم', 'مهم غير عاجل', 'عاجل غير مهم', 'لا عاجل ولا مهم')),
    status VARCHAR(20) NOT NULL DEFAULT 'لم تبدأ'
        CHECK (status IN ('لم تبدأ', 'قيد التنفيذ', 'منتهية')),
    project VARCHAR(50) DEFAULT 'أخرى',
    due_date DATE,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_tasks_quadrant ON tasks(quadrant);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_project ON tasks(project);

-- تحديث updated_at تلقائياً عند أي تعديل
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_tasks_updated_at ON tasks;
CREATE TRIGGER trg_tasks_updated_at
    BEFORE UPDATE ON tasks
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();
