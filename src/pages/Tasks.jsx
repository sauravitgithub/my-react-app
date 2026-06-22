// src/pages/Tasks.jsx
import React, { useState, useEffect } from "react";

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem("crm_theme");
    return savedTheme ? savedTheme === "dark" : true;
  });

  const currentCardBg = isDarkMode ? "#1e293b" : "#ffffff";
  const currentTextColor = isDarkMode ? "#ffffff" : "#0f172a";
  const currentSubTextColor = isDarkMode ? "#94a3b8" : "#475569";
  const borderLine = isDarkMode ? "1px solid #334155" : "1px solid #cbd5e1";
  const currentInputBg = isDarkMode ? "#151f32" : "#ffffff";
  const bgColor = isDarkMode ? "#0b0f19" : "#f1f5f9";

  // Demo data — last resort fallback only
  const initialTasks = [
    { id: 1, title: "Follow up with Acme Corp", priority: "High", status: "Pending", created_at: new Date().toISOString().split('T')[0] },
    { id: 2, title: "Prepare project proposal", priority: "Medium", status: "Completed", created_at: new Date().toISOString().split('T')[0] },
  ];

  const saveToLocalStorage = (data) => {
    localStorage.setItem("crm_tasks", JSON.stringify(data));
  };

  // ✅ BACKEND FIRST — localStorage and demo data are fallbacks only
  const fetchTasks = async () => {
    setLoading(true);
    try {
      const response = await fetch("http://localhost:8000/api/tasks");
      if (response.ok) {
        const data = await response.json();
        setTasks(data);
        saveToLocalStorage(data); // keep cache in sync
      } else {
        throw new Error("API error");
      }
    } catch (err) {
      console.error("API failed, falling back to localStorage:", err);

      // Fallback 1: localStorage
      const savedData = localStorage.getItem("crm_tasks");
      if (savedData) {
        try {
          const parsedData = JSON.parse(savedData);
          if (parsedData.length > 0) {
            setTasks(parsedData);
            return;
          }
        } catch (e) {
          console.error("Error parsing localStorage data");
        }
      }

      // Fallback 2: demo data
      setTasks(initialTasks);
      saveToLocalStorage(initialTasks);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const toggleTheme = () => {
    const nextTheme = !isDarkMode;
    setIsDarkMode(nextTheme);
    localStorage.setItem("crm_theme", nextTheme ? "dark" : "light");
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await fetch("http://localhost:8000/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, priority, status: "Pending" }),
      });
      if (response.ok) {
        setMessage("✅ Task added!");
        await fetchTasks(); // re-fetch from backend
      } else {
        throw new Error("API error");
      }
    } catch (err) {
      console.error("API failed, saving locally:", err);
      const newTask = {
        id: tasks.length > 0 ? Math.max(...tasks.map(t => t.id)) + 1 : 1,
        title,
        priority,
        status: "Pending",
        created_at: new Date().toISOString().split('T')[0]
      };
      const updatedTasks = [...tasks, newTask];
      setTasks(updatedTasks);
      saveToLocalStorage(updatedTasks);
      setMessage("✅ Task added!");
    } finally {
      setTitle("");
      setPriority("Medium");
      setTimeout(() => setMessage(""), 3000);
      setLoading(false);
    }
  };

  // ✅ TOGGLE STATUS — hits backend, re-fetches
  const toggleStatus = async (id) => {
    const task = tasks.find(t => t.id === id);
    const newStatus = task.status === "Pending" ? "Completed" : "Pending";
    try {
      const response = await fetch(`http://localhost:8000/api/tasks/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...task, status: newStatus }),
      });
      if (response.ok) {
        await fetchTasks();
      } else {
        throw new Error("API error");
      }
    } catch (err) {
      console.error("API failed, updating locally:", err);
      const updatedTasks = tasks.map(t => t.id === id ? { ...t, status: newStatus } : t);
      setTasks(updatedTasks);
      saveToLocalStorage(updatedTasks);
    }
  };

  // ✅ DELETE — hits backend, re-fetches so deleted record stays gone
  const deleteTask = async (id) => {
    if (!window.confirm("⚠️ Are you sure you want to delete this task?")) return;
    try {
      const response = await fetch(`http://localhost:8000/api/tasks/${id}`, { method: "DELETE" });
      if (response.ok) {
        setMessage("🗑️ Task deleted!");
        await fetchTasks(); // re-fetch from backend
      } else {
        throw new Error("API error");
      }
    } catch (err) {
      console.error("API delete failed, deleting locally:", err);
      const updatedTasks = tasks.filter(t => t.id !== id);
      setTasks(updatedTasks);
      saveToLocalStorage(updatedTasks);
      setMessage("🗑️ Task deleted!");
    }
    setTimeout(() => setMessage(""), 3000);
  };

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === "Completed").length;
  const pendingTasks = tasks.filter(t => t.status === "Pending").length;

  return (
    <div style={{ ...styles.tasksWrapper, backgroundColor: bgColor }}>

      {/* Header */}
      <div style={{ ...styles.headerContainer, backgroundColor: isDarkMode ? "#151f32" : "#ffffff", borderBottom: borderLine }}>
        <div>
          <h1 style={{ ...styles.headerTitle, color: currentTextColor }}>📌 Task Management</h1>
          <p style={{ margin: 0, fontSize: "14px", color: currentSubTextColor }}>Track internal operations targets and workload states</p>
        </div>
        <button
          onClick={toggleTheme}
          style={{ ...styles.themeButton, backgroundColor: isDarkMode ? "#38bdf8" : "#0f172a", color: isDarkMode ? "#0f172a" : "#ffffff" }}
        >
          {isDarkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "20px", marginBottom: "25px" }}>
        {[
          { label: "Total Tasks", value: totalTasks, icon: "📌", color: "#38bdf8" },
          { label: "Completed", value: completedTasks, icon: "✅", color: "#10b981" },
          { label: "Pending", value: pendingTasks, icon: "⏳", color: "#f59e0b" },
        ].map((stat, idx) => (
          <div key={idx} style={{ padding: "20px", borderRadius: "12px", backgroundColor: currentCardBg, border: borderLine, borderLeft: `5px solid ${stat.color}`, boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}>
            <span style={{ fontSize: "24px" }}>{stat.icon}</span>
            <h3 style={{ margin: "8px 0 4px 0", fontSize: "13px", fontWeight: "600", textTransform: "uppercase", color: currentSubTextColor }}>{stat.label}</h3>
            <p style={{ fontSize: "28px", fontWeight: "bold", margin: 0, color: currentTextColor }}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Message */}
      {message && (
        <div style={{ padding: "12px 18px", borderRadius: "8px", marginBottom: "20px", fontSize: "15px", fontWeight: "500", backgroundColor: message.includes("deleted") ? "#dcfce7" : "#dbeafe", color: message.includes("deleted") ? "#15803d" : "#1d4ed8" }}>
          {message}
        </div>
      )}

      {/* Form Card */}
      <div style={{ ...styles.formCard, backgroundColor: currentCardBg, border: borderLine }}>
        <h3 style={{ marginTop: 0, color: currentTextColor }}>➕ Assign New Task</h3>
        <form onSubmit={handleAddTask} style={styles.form}>
          <input
            type="text"
            placeholder="Task description..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={{ ...styles.input, backgroundColor: currentInputBg, color: currentTextColor, border: borderLine }}
            required
          />
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            style={{ ...styles.select, backgroundColor: currentInputBg, color: currentTextColor, border: borderLine }}
          >
            <option value="High">🔥 High Priority</option>
            <option value="Medium">⚡ Medium Priority</option>
            <option value="Low">🌱 Low Priority</option>
          </select>
          <button type="submit" style={styles.button} disabled={loading}>
            {loading ? "⏳..." : "Add Task"}
          </button>
        </form>
      </div>

      {/* Table Card */}
      <div style={{ ...styles.tableCard, backgroundColor: currentCardBg, border: borderLine }}>
        <h3 style={{ marginTop: 0, color: currentTextColor }}>📋 Task List</h3>

        {loading ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "40px 0" }}>
            <div style={{ width: "40px", height: "40px", border: "4px solid #e2e8f0", borderTop: "4px solid #f59e0b", borderRadius: "50%", animation: "spin 1s linear infinite" }}></div>
            <p style={{ color: currentSubTextColor }}>Loading...</p>
          </div>
        ) : tasks.length === 0 ? (
          <p style={{ color: currentSubTextColor, textAlign: "center", padding: "40px 0" }}>No tasks yet. Add one above!</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={styles.table}>
              <thead>
                <tr style={{ backgroundColor: isDarkMode ? "#151f32" : "#f1f5f9" }}>
                  <th style={{ ...styles.th, color: currentSubTextColor, borderBottom: borderLine }}>Task</th>
                  <th style={{ ...styles.th, color: currentSubTextColor, borderBottom: borderLine }}>Priority</th>
                  <th style={{ ...styles.th, color: currentSubTextColor, borderBottom: borderLine }}>Status</th>
                  <th style={{ ...styles.th, color: currentSubTextColor, borderBottom: borderLine }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((task) => (
                  <tr key={task.id} style={{ borderBottom: borderLine }}>
                    <td style={{ ...styles.td, fontWeight: "bold", textDecoration: task.status === "Completed" ? "line-through" : "none", color: task.status === "Completed" ? "#94a3b8" : currentTextColor }}>
                      {task.title}
                    </td>
                    <td style={styles.td}>
                      <span style={{ ...styles.badge, backgroundColor: task.priority === "High" ? "#fee2e2" : task.priority === "Medium" ? "#fef3c7" : "#dcfce7", color: task.priority === "High" ? "#991b1b" : task.priority === "Medium" ? "#92400e" : "#166534" }}>
                        {task.priority}
                      </span>
                    </td>
                    <td style={styles.td}>
                      <button onClick={() => toggleStatus(task.id)} style={{ ...styles.statusBtn, backgroundColor: task.status === "Completed" ? "#dcfce7" : isDarkMode ? "#151f32" : "#e2e8f0", color: task.status === "Completed" ? "#166534" : currentTextColor, borderColor: isDarkMode ? "#334155" : "#cbd5e1" }}>
                        {task.status === "Completed" ? "✅ Completed" : "⏳ Pending"}
                      </button>
                    </td>
                    <td style={styles.td}>
                      <button onClick={() => deleteTask(task.id)} style={styles.deleteBtn}>🗑️ Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

const styles = {
  tasksWrapper: {
    padding: "30px",
    position: "absolute",
    left: "260px",
    top: 0,
    width: "calc(100% - 260px)",
    minHeight: "100vh",
    boxSizing: "border-box",
    fontFamily: "Arial, sans-serif",
    transition: "background-color 0.3s ease"
  },
  headerContainer: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "20px 24px",
    borderRadius: "16px",
    marginBottom: "25px",
    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)"
  },
  headerTitle: { margin: "0 0 4px 0", fontSize: "28px", fontWeight: "bold" },
  themeButton: {
    border: "none",
    padding: "12px 20px",
    borderRadius: "30px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "bold",
    boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
    transition: "transform 0.2s"
  },
  formCard: { padding: "20px", borderRadius: "12px", boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.05)", marginBottom: "25px" },
  form: { display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center" },
  input: { padding: "12px", borderRadius: "6px", fontSize: "14px", flex: 1, minWidth: "200px", outline: "none", transition: "all 0.2s" },
  select: { padding: "12px", borderRadius: "6px", fontSize: "14px", cursor: "pointer", minWidth: "150px", outline: "none" },
  button: { padding: "12px 22px", backgroundColor: "#f59e0b", color: "white", border: "none", borderRadius: "6px", fontWeight: "bold", cursor: "pointer" },
  statusBtn: { padding: "6px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", fontWeight: "bold", cursor: "pointer", transition: "all 0.2s" },
  deleteBtn: { padding: "6px 12px", backgroundColor: "#ef4444", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "13px", fontWeight: "bold" },
  tableCard: { padding: "20px", borderRadius: "12px", boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.05)" },
  table: { width: "100%", borderCollapse: "collapse", textAlign: "left" },
  th: { padding: "14px", fontWeight: "600", fontSize: "13px", textTransform: "uppercase", letterSpacing: "0.5px" },
  td: { padding: "14px", fontSize: "14px" },
  badge: { padding: "4px 10px", borderRadius: "6px", fontSize: "12px", fontWeight: "bold" }
};

export default Tasks;