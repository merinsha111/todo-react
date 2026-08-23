import { useState, useEffect } from "react";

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

  const inputClass =
    "w-full rounded-xl border-2 border-purple-100 bg-gray-50 px-4 py-3 text-gray-700 outline-none transition focus:border-purple-500 focus:bg-white dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:focus:border-purple-500";

  const selectClass =
    "w-full rounded-xl border-2 border-purple-100 bg-gray-50 px-3 py-3 text-gray-700 outline-none transition focus:border-purple-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white";

  return (
    <div
      className={`min-h-screen px-4 py-8 transition-colors ${
        darkMode
          ? "bg-gray-950 text-white"
          : "bg-gradient-to-br from-purple-100 via-white to-pink-100 text-gray-800"
      }`}
    >
      <div className="mx-auto w-full max-w-4xl rounded-3xl bg-white p-6 shadow-2xl sm:p-8 dark:bg-gray-900">

        {/* Header */}
        <div className="mb-8 flex flex-col items-center justify-between gap-4 sm:flex-row">
          <h1 className="m-0 text-4xl font-bold tracking-tight text-purple-800 dark:text-purple-300">
            My To-Do List
          </h1>

          <button
            className="rounded-xl bg-purple-100 px-4 py-2 font-medium text-purple-700 transition hover:bg-purple-200 dark:bg-gray-800 dark:text-purple-300 dark:hover:bg-gray-700"
            onClick={() => setDarkMode(!darkMode)}
          >
            {darkMode ? "☀️ Light" : "🌙 Dark"}
          </button>
        </div>

        {/* Search */}
        <div className="mb-5">
          <input
            type="text"
            placeholder="🔍 Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={inputClass}
          />
        </div>

        {/* Add Task */}
        <div className="mb-6 grid grid-cols-1 gap-3 md:grid-cols-4">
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
            className={inputClass}
          />

          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className={selectClass}
          >
            <option value="high">🔴 High</option>
            <option value="medium">🟠 Medium</option>
            <option value="low">🟢 Low</option>
          </select>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={selectClass}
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
            className={selectClass}
          />

          <button
            onClick={addTask}
            className="rounded-xl bg-purple-600 px-5 py-3 font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-purple-700 md:col-span-4"
          >
            + Add Task
          </button>
        </div>

        {/* Filters */}
        <div className="mb-6 flex flex-wrap justify-center gap-2">
          {[
            ["all", `All (${totalTasks})`],
            ["active", `Active (${activeTasks})`],
            ["completed", `Completed (${completedTasks})`],
          ].map(([value, label]) => (
            <button
              key={value}
              onClick={() => setFilter(value)}
              className={`rounded-xl border px-5 py-2.5 font-medium transition ${
                filter === value
                  ? "border-purple-600 bg-purple-600 text-white shadow-md"
                  : "border-purple-200 bg-white text-purple-700 hover:bg-purple-50 dark:border-gray-700 dark:bg-gray-800 dark:text-purple-300 dark:hover:bg-gray-700"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Task List */}
        <div className="flex flex-col gap-3">
          {filteredTasks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 py-12 text-center dark:border-gray-700">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-purple-100 text-2xl font-bold text-purple-600 dark:bg-purple-900/40">
                ✓
              </div>

              <p className="text-gray-500 dark:text-gray-400">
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
                key={item.id}
                className={`rounded-2xl border p-4 transition hover:-translate-y-0.5 hover:shadow-md ${
                  isOverdue(item)
                    ? "border-red-300 bg-red-50 dark:border-red-800 dark:bg-red-950/30"
                    : "border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800"
                }`}
              >
                {editingId === item.id ? (
                  /* EDIT MODE */
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
                    <input
                      value={editingText}
                      onChange={(e) => setEditingText(e.target.value)}
                      className={inputClass}
                    />

                    <select
                      value={editingPriority}
                      onChange={(e) =>
                        setEditingPriority(e.target.value)
                      }
                      className={selectClass}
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
                      className={selectClass}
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
                      className={selectClass}
                    />

                    <div className="flex gap-2 md:col-span-4">
                      <button
                        onClick={() => saveEdit(item.id)}
                        className="flex-1 rounded-lg bg-emerald-500 px-4 py-2 font-medium text-white transition hover:bg-emerald-600"
                      >
                        Save
                      </button>

                      <button
                        onClick={() => setEditingId(null)}
                        className="flex-1 rounded-lg bg-gray-500 px-4 py-2 font-medium text-white transition hover:bg-gray-600"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  /* NORMAL MODE */
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <input
                        type="checkbox"
                        checked={item.completed}
                        onChange={() => toggleTask(item.id)}
                        className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-purple-600"
                      />

                      <div className="min-w-0 flex-1">
                        <span
                          className={`block break-words text-lg font-medium ${
                            item.completed
                              ? "text-gray-400 line-through"
                              : "text-gray-700 dark:text-gray-100"
                          }`}
                        >
                          {item.text}
                        </span>

                        <div className="mt-2 flex flex-wrap gap-2 text-sm">
                          <span
                            className={`rounded-full px-3 py-1 font-medium ${
                              item.priority === "high"
                                ? "bg-red-100 text-red-700"
                                : item.priority === "medium"
                                ? "bg-orange-100 text-orange-700"
                                : "bg-green-100 text-green-700"
                            }`}
                          >
                            {item.priority === "high"
                              ? "🔴 High"
                              : item.priority === "medium"
                              ? "🟠 Medium"
                              : "🟢 Low"}
                          </span>

                          <span className="rounded-full bg-purple-100 px-3 py-1 font-medium text-purple-700">
                            📁 {item.category}
                          </span>

                          {item.dueDate && (
                            <span
                              className={`rounded-full px-3 py-1 font-medium ${
                                isOverdue(item)
                                  ? "bg-red-100 text-red-700"
                                  : "bg-blue-100 text-blue-700"
                              }`}
                            >
                              📅 {item.dueDate}
                              {isOverdue(item) && " - OVERDUE"}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 sm:shrink-0">
                      <button
                        onClick={() => startEdit(item)}
                        className="flex-1 rounded-lg bg-purple-600 px-4 py-2 font-medium text-white transition hover:bg-purple-700 sm:flex-none"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => deleteTask(item.id)}
                        className="flex-1 rounded-lg bg-red-500 px-4 py-2 font-medium text-white transition hover:bg-red-600 sm:flex-none"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Statistics */}
        <div className="my-6 grid grid-cols-2 gap-3 rounded-2xl bg-purple-50 p-5 dark:bg-purple-950/40 sm:grid-cols-4">
          <div className="text-center">
            <strong className="block text-2xl font-bold text-purple-700 dark:text-purple-300">
              {totalTasks}
            </strong>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Total
            </span>
          </div>

          <div className="text-center">
            <strong className="block text-2xl font-bold text-blue-600">
              {activeTasks}
            </strong>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Active
            </span>
          </div>

          <div className="text-center">
            <strong className="block text-2xl font-bold text-emerald-600">
              {completedTasks}
            </strong>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Completed
            </span>
          </div>

          <div className="text-center">
            <strong className="block text-2xl font-bold text-purple-700 dark:text-purple-300">
              {completionPercentage}%
            </strong>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Progress
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="mb-2 flex justify-between text-sm font-medium text-gray-600 dark:text-gray-300">
            <span>Overall Progress</span>
            <span>{completionPercentage}%</span>
          </div>

          <div className="h-3 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
            <div
              className="h-full rounded-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-500"
              style={{ width: `${completionPercentage}%` }}
            ></div>
          </div>
        </div>

        {/* Bottom */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-gray-200 pt-5 dark:border-gray-700 sm:flex-row">
          <p className="text-gray-500 dark:text-gray-400">
            Remaining Tasks:{" "}
            <strong className="text-purple-600 dark:text-purple-300">
              {activeTasks}
            </strong>
          </p>

          <button
            onClick={clearCompleted}
            disabled={completedTasks === 0}
            className="rounded-lg bg-gray-100 px-4 py-2 font-medium text-gray-600 transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
          >
            Clear Completed
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;