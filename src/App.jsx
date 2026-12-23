import { useEffect, useMemo, useState } from 'react'

const STORAGE_KEY = 'taskmaster.tasks.v1'

function readTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return []
    const parsed = JSON.parse(saved)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export default function App() {
  const [tasks, setTasks] = useState(readTasks)
  const [newTitle, setNewTitle] = useState('')
  const [filter, setFilter] = useState('all')
  const [editingId, setEditingId] = useState(null)
  const [editingTitle, setEditingTitle] = useState('')

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  }, [tasks])

  const counts = useMemo(() => ({
    all: tasks.length,
    active: tasks.filter((task) => !task.completed).length,
    completed: tasks.filter((task) => task.completed).length,
  }), [tasks])

  const visibleTasks = tasks.filter((task) => {
    if (filter === 'active') return !task.completed
    if (filter === 'completed') return task.completed
    return true
  })

  function addTask(event) {
    event.preventDefault()
    const title = newTitle.trim()
    if (!title) return
    setTasks((current) => [
      { id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()), title, completed: false, createdAt: new Date().toISOString() },
      ...current,
    ])
    setNewTitle('')
  }

  function toggleTask(id) {
    setTasks((current) => current.map((task) =>
      task.id === id ? { ...task, completed: !task.completed } : task
    ))
  }

  function deleteTask(id) {
    setTasks((current) => current.filter((task) => task.id !== id))
    if (editingId === id) setEditingId(null)
  }

  function beginEdit(task) {
    setEditingId(task.id)
    setEditingTitle(task.title)
  }

  function saveEdit(id) {
    const title = editingTitle.trim()
    if (!title) return
    setTasks((current) => current.map((task) =>
      task.id === id ? { ...task, title } : task
    ))
    setEditingId(null)
    setEditingTitle('')
  }

  function clearCompleted() {
    setTasks((current) => current.filter((task) => !task.completed))
  }

  return (
    <main className="page">
      <section className="app-shell">
        <header className="header">
          <div className="brand-mark">✓</div>
          <div>
            <p className="eyebrow">ПЛАНИРУЙ ПРОЩЕ</p>
            <h1>TaskMaster</h1>
            <p className="subtitle">Твои задачи — под контролем</p>
          </div>
        </header>

        <form className="add-form" onSubmit={addTask}>
          <input
            aria-label="Новая задача"
            value={newTitle}
            onChange={(event) => setNewTitle(event.target.value)}
            placeholder="Например, подготовить отчёт по практике..."
            maxLength={120}
          />
          <button type="submit" disabled={!newTitle.trim()}>Добавить</button>
        </form>

        <div className="toolbar">
          <div className="filters" aria-label="Фильтр задач">
            <button className={filter === 'all' ? 'filter active' : 'filter'} onClick={() => setFilter('all')} type="button">Все <span>{counts.all}</span></button>
            <button className={filter === 'active' ? 'filter active' : 'filter'} onClick={() => setFilter('active')} type="button">Активные <span>{counts.active}</span></button>
            <button className={filter === 'completed' ? 'filter active' : 'filter'} onClick={() => setFilter('completed')} type="button">Выполненные <span>{counts.completed}</span></button>
          </div>
          {counts.completed > 0 && <button className="clear-button" onClick={clearCompleted} type="button">Удалить выполненные</button>}
        </div>

        <section className="task-list" aria-label="Список задач">
          {visibleTasks.length === 0 ? (
            <div className="empty">
              <div className="empty-icon">✦</div>
              <strong>{tasks.length === 0 ? 'Пока нет задач' : 'Здесь пока пусто'}</strong>
              <p>{tasks.length === 0 ? 'Добавь первую задачу с помощью поля выше.' : 'Попробуй выбрать другой фильтр.'}</p>
            </div>
          ) : visibleTasks.map((task) => (
            <article className={task.completed ? 'task completed' : 'task'} key={task.id}>
              <input
                className="task-check"
                type="checkbox"
                checked={task.completed}
                onChange={() => toggleTask(task.id)}
                aria-label={`Отметить задачу: ${task.title}`}
              />
              {editingId === task.id ? (
                <form className="edit-form" onSubmit={(event) => { event.preventDefault(); saveEdit(task.id) }}>
                  <input autoFocus value={editingTitle} onChange={(event) => setEditingTitle(event.target.value)} maxLength={120} />
                  <button type="submit" className="save-button">Сохранить</button>
                  <button type="button" className="cancel-button" onClick={() => setEditingId(null)}>Отмена</button>
                </form>
              ) : (
                <>
                  <span className="task-title">{task.title}</span>
                  <div className="task-actions">
                    <button type="button" onClick={() => beginEdit(task)} aria-label="Редактировать задачу" title="Редактировать">✎</button>
                    <button type="button" onClick={() => deleteTask(task.id)} aria-label="Удалить задачу" title="Удалить">×</button>
                  </div>
                </>
              )}
            </article>
          ))}
        </section>

        <footer className="footer">
          <span>Осталось выполнить: <b>{counts.active}</b></span>
          <span className="storage-status"><i /> Сохранение в браузере включено</span>
        </footer>
      </section>
      <p className="page-note">Данные сохраняются локально в этом браузере с помощью LocalStorage.</p>
    </main>
  )
}