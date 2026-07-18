const QUAD_TO_LIST = {
  'عاجل ومهم': 'list-q1',
  'مهم غير عاجل': 'list-q2',
  'عاجل غير مهم': 'list-q3',
  'لا عاجل ولا مهم': 'list-q4',
};

const modal = document.getElementById('modal');
const form = document.getElementById('taskForm');
const deleteBtn = document.getElementById('deleteBtn');

async function fetchTasks() {
  const res = await fetch('/api/tasks');
  const tasks = await res.json();
  renderTasks(tasks);
}

function renderTasks(tasks) {
  Object.values(QUAD_TO_LIST).forEach(id => {
    document.getElementById(id).innerHTML = '';
  });

  const grouped = { 'عاجل ومهم': [], 'مهم غير عاجل': [], 'عاجل غير مهم': [], 'لا عاجل ولا مهم': [] };
  tasks.forEach(t => grouped[t.quadrant]?.push(t));

  Object.entries(grouped).forEach(([quad, list]) => {
    const container = document.getElementById(QUAD_TO_LIST[quad]);
    if (!list.length) {
      container.innerHTML = '<p class="empty-hint">لا توجد مهام هنا</p>';
      return;
    }
    list.forEach(task => container.appendChild(renderCard(task)));
  });
}

function renderCard(task) {
  const card = document.createElement('div');
  card.className = 'task-card' + (task.status === 'منتهية' ? ' task-card--done' : '');
  card.innerHTML = `
    <p class="task-card__title">${escapeHtml(task.title)}</p>
    <div class="task-card__meta">
      <span>${escapeHtml(task.status)}</span>
      <span>${escapeHtml(task.project || 'أخرى')}</span>
      ${task.due_date ? `<span>${formatDate(task.due_date)}</span>` : ''}
    </div>
  `;
  card.addEventListener('click', () => openEdit(task));
  return card;
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str ?? '';
  return div.innerHTML;
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('ar-LY', { month: 'short', day: 'numeric' });
}

function openAdd() {
  form.reset();
  document.getElementById('taskId').value = '';
  document.getElementById('modalTitle').textContent = 'مهمة جديدة';
  deleteBtn.style.display = 'none';
  modal.classList.add('open');
}

function openEdit(task) {
  document.getElementById('taskId').value = task.id;
  document.getElementById('title').value = task.title;
  document.getElementById('quadrant').value = task.quadrant;
  document.getElementById('status').value = task.status;
  document.getElementById('project').value = task.project || 'أخرى';
  document.getElementById('due_date').value = task.due_date ? task.due_date.slice(0, 10) : '';
  document.getElementById('notes').value = task.notes || '';
  document.getElementById('modalTitle').textContent = 'تعديل المهمة';
  deleteBtn.style.display = 'inline-block';
  modal.classList.add('open');
}

function closeModal() {
  modal.classList.remove('open');
}

document.getElementById('openAdd').addEventListener('click', openAdd);
document.getElementById('closeModal').addEventListener('click', closeModal);
modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('taskId').value;
  const payload = {
    title: document.getElementById('title').value,
    quadrant: document.getElementById('quadrant').value,
    status: document.getElementById('status').value,
    project: document.getElementById('project').value,
    due_date: document.getElementById('due_date').value || null,
    notes: document.getElementById('notes').value,
  };

  const url = id ? `/api/tasks/${id}` : '/api/tasks';
  const method = id ? 'PUT' : 'POST';

  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (res.ok) {
    closeModal();
    fetchTasks();
  } else {
    const err = await res.json();
    alert(err.error || 'حدث خطأ');
  }
});

deleteBtn.addEventListener('click', async () => {
  const id = document.getElementById('taskId').value;
  if (!id || !confirm('حذف هذه المهمة؟')) return;
  const res = await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
  if (res.ok) {
    closeModal();
    fetchTasks();
  }
});

fetchTasks();
