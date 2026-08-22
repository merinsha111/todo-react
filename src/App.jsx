import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [task, setTask] = useState("");
  const [priority, setPriority] = useState("medium");
  const [category, setCategory] = useState("Personal");
  const [dueDate, setDueDate] = useState("");

  const [tasks, setTasks] = useState(() => {
    const savedTasks = localStorage.getItem("tasks");
    return savedTasks ? JSON.parse(savedTasks) : [];
  });

  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState("");
  const [editingPriority, setEditingPriority] = useState("medium");
  const [editingCategory, setEditingCategory] = useState("Personal");
  const [editingDueDate, setEditingDueDate] = useState("");

  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("darkMode") === "true";
  });

  // Save tasks
  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  // Save dark mode
  useEffect(() => {
    localStorage.setItem("darkMode", darkMode);
  }, [darkMode]);

  // Add task
  const addTask = () => {
    if (task.trim() === "") return;

    const newTask = {
      id: Date.now(),
      text: task.trim(),
      completed: false,
      priority,
      category,
      dueDate,
    };

    setTasks([...tasks, newTask]);

    setTask("");
    setPriority("medium");
    setCategory("Personal");
    setDueDate("");
  };

  // Complete task
  const toggleTask = (id) => {
    setTasks(
      tasks.map((item) =>
        item.id === id
          ? { ...item, completed: !item.completed }
          : item
      )
    );
  };

  // Delete task
  const deleteTask = (id) => {
    setTasks(tasks.filter((item) => item.id !== id));
  };

  // Start editing
  const startEdit = (item) => {
    setEditingId(item.id);
    setEditingText(item.text);
    setEditingPriority(item.priority || "medium");
    setEditingCategory(item.category || "Personal");
    setEditingDueDate(item.dueDate || "");
  };

  // Save edit
  const saveEdit = (id) => {
    if (editingText.trim() === "") return;

    setTasks(
      tasks.map((item) =>
        item.id === id
          ? {
              ...item,
              text: editingText.trim(),
              priority: editingPriority,
              category: editingCategory,
              dueDate: editingDueDate,
            }
          : item
      )
    );

    setEditingId(null);
    setEditingText("");
  };

  // Clear completed tasks
  const clearCompleted = () => {
    setTasks(tasks.filter((item) => !item.completed));
  };

  // Filter tasks
  const filteredTasks = tasks.filter((item) => {
    const matchesFilter =
      filter === "all"
        ? true
        : filter === "active"
        ? !item.completed
        : item.completed;

    const matchesSearch = item.text
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  // Statistics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((item) => item.completed).length;
  const activeTasks = totalTasks - completedTasks;

  const completionPercentage =
    totalTasks === 0
      ? 0
      : Math.round((completedTasks / totalTasks) * 100);

  // Check overdue
  const isOverdue = (item) => {
    if (!item.dueDate || item.completed) return false;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const due = new Date(item.dueDate);
    due.setHours(0, 0, 0, 0);

    return due < today;
  };

  return (
    <div className={darkMode ? "app dark" : "app"}>
      <div className="container">

        {/* Header */}
        <div className="header">
          <h1>My To-Do List</h1>

          <button
            className="theme-button"
            onClick={() => setDarkMode(!darkMode)}
          >
            {darkMode ? "☀️ Light" : "🌙 Dark"}
          </button>
        </div>

        {/* Search */}
        <div className="search-section">
          <input
            type="text"
            placeholder="🔍 Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Add Task */}
        <div className="input-section">

          <input
            type="text"
            placeholder="Enter your task..."
            value={task}
            onChange={(e) => setTask(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                addTask();
              }
            }}
          />

          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option value="high">🔴 High</option>
            <option value="medium">🟠 Medium</option>
            <option value="low">🟢 Low</option>
          </select>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option>Personal</option>
            <option>School</option>
            <option>Work</option>
            <option>Other</option>
          </select>

          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />

          <button onClick={addTask}>Add</button>
        </div>

        {/* Filters */}
        <div className="filters">

          <button
            className={filter === "all" ? "active-filter" : ""}
            onClick={() => setFilter("all")}
          >
            All ({totalTasks})
          </button>

          <button
            className={filter === "active" ? "active-filter" : ""}
            onClick={() => setFilter("active")}
          >
            Active ({activeTasks})
          </button>

          <button
            className={filter === "completed" ? "active-filter" : ""}
            onClick={() => setFilter("completed")}
          >
            Completed ({completedTasks})
          </button>

        </div>

        {/* Task List */}
        <div className="task-list">

          {filteredTasks.length === 0 ? (
            <div className="empty-message">
              <div className="empty-icon">✓</div>

              <p>
                {search
                  ? "No tasks found"
                  : filter === "completed"
                  ? "No completed tasks"
                  : filter === "active"
                  ? "No active tasks"
                  : "No tasks yet. Add one above!"}
              </p>
            </div>
          ) : (
            filteredTasks.map((item) => (

              <div
                className={`task ${
                  item.completed ? "task-completed" : ""
                } ${isOverdue(item) ? "task-overdue" : ""}`}
                key={item.id}
              >

                {editingId === item.id ? (

                  /* EDIT MODE */
                  <div className="edit-area">

                    <input
                      className="edit-input"
                      value={editingText}
                      onChange={(e) =>
                        setEditingText(e.target.value)
                      }
                    />

                    <select
                      value={editingPriority}
                      onChange={(e) =>
                        setEditingPriority(e.target.value)
                      }
                    >
                      <option value="high">🔴 High</option>
                      <option value="medium">🟠 Medium</option>
                      <option value="low">🟢 Low</option>
                    </select>

                    <select
                      value={editingCategory}
                      onChange={(e) =>
                        setEditingCategory(e.target.value)
                      }
                    >
                      <option>Personal</option>
                      <option>School</option>
                      <option>Work</option>
                      <option>Other</option>
                    </select>

                    <input
                      type="date"
                      value={editingDueDate}
                      onChange={(e) =>
                        setEditingDueDate(e.target.value)
                      }
                    />

                    <div className="edit-buttons">

                      <button
                        className="save-button"
                        onClick={() => saveEdit(item.id)}
                      >
                        Save
                      </button>

                      <button
                        className="cancel-button"
                        onClick={() => setEditingId(null)}
                      >
                        Cancel
                      </button>

                    </div>

                  </div>

                ) : (

                  /* NORMAL MODE */
                  <>
                    <div className="task-content">

                      <input
                        type="checkbox"
                        checked={item.completed}
                        onChange={() => toggleTask(item.id)}
                      />

                      <div className="task-info">

                        <span
                          className={
                            item.completed ? "completed" : ""
                          }
                        >
                          {item.text}
                        </span>

                        <div className="task-details">

                          <span
                            className={`priority ${item.priority}`}
                          >
                            {item.priority === "high"
                              ? "🔴 High"
                              : item.priority === "medium"
                              ? "🟠 Medium"
                              : "🟢 Low"}
                          </span>

                          <span className="category">
                            📁 {item.category}
                          </span>

                          {item.dueDate && (
                            <span
                              className={
                                isOverdue(item)
                                  ? "overdue"
                                  : "due-date"
                              }
                            >
                              📅 {item.dueDate}
                              {isOverdue(item) && " - OVERDUE"}
                            </span>
                          )}

                        </div>

                      </div>

                    </div>

                    <div className="task-buttons">

                      <button
                        className="edit-button"
                        onClick={() => startEdit(item)}
                      >
                        Edit
                      </button>

                      <button
                        className="delete-button"
                        onClick={() => deleteTask(item.id)}
                      >
                        Delete
                      </button>

                    </div>
                  </>
                )}

              </div>

            ))
          )}

        </div>

        {/* Statistics */}
        <div className="stats">

          <div className="stat">
            <strong>{totalTasks}</strong>
            <span>Total</span>
          </div>

          <div className="stat">
            <strong>{activeTasks}</strong>
            <span>Active</span>
          </div>

          <div className="stat">
            <strong>{completedTasks}</strong>
            <span>Completed</span>
          </div>

          <div className="stat">
            <strong>{completionPercentage}%</strong>
            <span>Progress</span>
          </div>

        </div>

        {/* Progress Bar */}
        <div className="progress-section">

          <div className="progress-text">
            <span>Overall Progress</span>
            <span>{completionPercentage}%</span>
          </div>

          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${completionPercentage}%` }}
            ></div>
          </div>

        </div>

        {/* Bottom */}
        <div className="bottom-section">

          <p>
            Remaining Tasks: <strong>{activeTasks}</strong>
          </p>

          <button
            className="clear-button"
            onClick={clearCompleted}
            disabled={completedTasks === 0}
          >
            Clear Completed
          </button>

        </div>

      </div>
    </div>
  );
}

export default App;