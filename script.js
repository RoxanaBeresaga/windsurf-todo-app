(function () {
  const STORAGE_KEY = 'todo-items-v1';

  const form = document.getElementById('task-form');
  const input = document.getElementById('task-input');
  const list = document.getElementById('task-list');

  /** @type {{ id: string, title: string, done: boolean }[]} */
  let items = load();
  render();

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = (input.value || '').trim();
    if (!title) return;

    items.push({ id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()), title, done: false });
    input.value = '';
    persist();
    render();
  });

  list.addEventListener('click', (e) => {
    const target = e.target;
    if (!(target instanceof HTMLElement)) return;

    const li = target.closest('li[data-id]');
    if (!li) return;
    const id = li.getAttribute('data-id');

    if (target.matches('input[type="checkbox"]')) {
      toggle(id);
    } else if (target.matches('button[data-action="delete"]')) {
      remove(id);
    }
  });

  function toggle(id) {
    items = items.map(i => i.id === id ? { ...i, done: !i.done } : i);
    persist();
    render();
  }

  function remove(id) {
    items = items.filter(i => i.id !== id);
    persist();
    render();
  }

  function render() {
    list.innerHTML = '';
    if (!items.length) {
      const empty = document.createElement('li');
      empty.className = 'task';
      empty.textContent = 'No hay tareas. ¡Agrega una!';
      empty.style.color = 'var(--muted)';
      list.appendChild(empty);
      return;
    }

    for (const item of items) {
      const li = document.createElement('li');
      li.className = 'task' + (item.done ? ' completed' : '');
      li.setAttribute('data-id', item.id);

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = item.done;
      checkbox.setAttribute('aria-label', 'Marcar completada');

      const title = document.createElement('span');
      title.className = 'title';
      title.textContent = item.title;

      const del = document.createElement('button');
      del.className = 'btn danger';
      del.setAttribute('data-action', 'delete');
      del.setAttribute('aria-label', 'Eliminar tarea');
      del.textContent = 'Eliminar';

      li.appendChild(checkbox);
      li.appendChild(title);
      li.appendChild(del);

      list.appendChild(li);
    }
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (_) { /* ignore */ }
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (_) {
      return [];
    }
  }
})();
