// src/pages/Meetings.jsx
import React, { useState, useEffect } from "react";

function Meetings() {
  const [meetings, setMeetings] = useState([]);
  const [clientName, setClientName] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [type, setType] = useState("Online");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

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
  const initialMeetings = [
    { id: 1, clientName: "Acme Corp (Product Demo)", date: "2026-06-22", time: "11:00 AM", type: "Online" },
    { id: 2, clientName: "Strategic Review Meeting", date: "2026-06-25", time: "04:30 PM", type: "In-Person" }
  ];

  const saveToLocalStorage = (data) => {
    localStorage.setItem("crm_meetings", JSON.stringify(data));
  };

  // ✅ BACKEND FIRST — localStorage and demo data are fallbacks only
  const fetchMeetings = async () => {
    setLoading(true);
    try {
      const response = await fetch("http://localhost:8000/api/meetings");
      if (response.ok) {
        const data = await response.json();
        setMeetings(data);
        saveToLocalStorage(data); // keep cache in sync
      } else {
        throw new Error("API error");
      }
    } catch (err) {
      console.error("API failed, falling back to localStorage:", err);

      // Fallback 1: localStorage
      const savedData = localStorage.getItem("crm_meetings");
      if (savedData) {
        try {
          const parsedData = JSON.parse(savedData);
          if (parsedData.length > 0) {
            setMeetings(parsedData);
            return;
          }
        } catch (e) {
          console.error("Error parsing localStorage data");
        }
      }

      // Fallback 2: demo data
      setMeetings(initialMeetings);
      saveToLocalStorage(initialMeetings);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMeetings();
  }, []);

  const toggleTheme = () => {
    const nextTheme = !isDarkMode;
    setIsDarkMode(nextTheme);
    localStorage.setItem("crm_theme", nextTheme ? "dark" : "light");
  };

  const handleAddMeeting = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await fetch("http://localhost:8000/api/meetings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientName, date, time, type }),
      });
      if (response.ok) {
        setMessage("✅ Meeting scheduled!");
        await fetchMeetings(); // re-fetch from backend
      } else {
        throw new Error("API error");
      }
    } catch (err) {
      console.error("API failed, saving locally:", err);
      const newMeeting = {
        id: meetings.length > 0 ? Math.max(...meetings.map(m => m.id)) + 1 : 1,
        clientName, date, time, type
      };
      const updatedMeetings = [...meetings, newMeeting];
      setMeetings(updatedMeetings);
      saveToLocalStorage(updatedMeetings);
      setMessage("✅ Meeting scheduled!");
    } finally {
      setClientName("");
      setDate("");
      setTime("");
      setType("Online");
      setTimeout(() => setMessage(""), 3000);
      setLoading(false);
    }
  };

  // ✅ DELETE — hits backend, re-fetches so deleted record stays gone
  const deleteMeeting = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this meeting?")) return;
    try {
      const response = await fetch(`http://localhost:8000/api/meetings/${id}`, { method: "DELETE" });
      if (response.ok) {
        setMessage("🗑️ Meeting cancelled!");
        await fetchMeetings(); // re-fetch from backend
      } else {
        throw new Error("API error");
      }
    } catch (err) {
      console.error("API delete failed, deleting locally:", err);
      const updatedMeetings = meetings.filter(m => m.id !== id);
      setMeetings(updatedMeetings);
      saveToLocalStorage(updatedMeetings);
      setMessage("🗑️ Meeting cancelled!");
    }
    setTimeout(() => setMessage(""), 3000);
  };

  const totalMeetings = meetings.length;
  const onlineMeetings = meetings.filter(m => m.type === "Online").length;
  const inPersonMeetings = meetings.filter(m => m.type === "In-Person").length;

  return (
    <div style={{ ...styles.meetingsWrapper, backgroundColor: bgColor }}>

      {/* Header */}
      <div style={{ ...styles.headerContainer, backgroundColor: isDarkMode ? "#151f32" : "#ffffff", borderBottom: borderLine }}>
        <div>
          <h1 style={{ ...styles.headerTitle, color: currentTextColor }}>📅 Meetings Scheduler</h1>
          <p style={{ margin: 0, fontSize: "14px", color: currentSubTextColor }}>Sync and align corporate client discussions and product reviews</p>
        </div>
        <button
          onClick={toggleTheme}
          style={{ ...styles.themeButton, backgroundColor: isDarkMode ? "#38bdf8" : "#0f172a", color: isDarkMode ? "#0f172a" : "#ffffff" }}
          type="button"
        >
          {isDarkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "20px", marginBottom: "25px" }}>
        {[
          { label: "Total Meetings", value: totalMeetings, icon: "📅", color: "#ec4899" },
          { label: "Online", value: onlineMeetings, icon: "🌐", color: "#10b981" },
          { label: "In-Person", value: inPersonMeetings, icon: "🤝", color: "#f59e0b" },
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
        <div style={{ padding: "12px 18px", borderRadius: "8px", marginBottom: "20px", fontSize: "15px", fontWeight: "500", backgroundColor: message.includes("cancelled") ? "#dcfce7" : "#dbeafe", color: message.includes("cancelled") ? "#15803d" : "#1d4ed8" }}>
          {message}
        </div>
      )}

      {/* Form Card */}
      <div style={{ ...styles.formCard, backgroundColor: currentCardBg, border: borderLine }}>
        <h3 style={{ marginTop: 0, color: currentTextColor }}>➕ Schedule New Corporate Meeting</h3>
        <form onSubmit={handleAddMeeting} style={styles.form}>
          <input
            type="text"
            placeholder="Client Name / Topic..."
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            style={{ ...styles.input, backgroundColor: currentInputBg, color: currentTextColor, border: borderLine }}
            required
          />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            style={{ ...styles.input, backgroundColor: currentInputBg, color: currentTextColor, border: borderLine }}
            required
          />
          <input
            type="text"
            placeholder="e.g. 11:00 AM"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            style={{ ...styles.input, backgroundColor: currentInputBg, color: currentTextColor, border: borderLine }}
            required
          />
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            style={{ ...styles.select, backgroundColor: currentInputBg, color: currentTextColor, border: borderLine }}
          >
            <option value="Online">🌐 Online Call</option>
            <option value="In-Person">🤝 In-Person Meet</option>
          </select>
          <button type="submit" style={styles.button} disabled={loading}>
            {loading ? "⏳..." : "Schedule"}
          </button>
        </form>
      </div>

      {/* Table Card */}
      <div style={{ ...styles.tableCard, backgroundColor: currentCardBg, border: borderLine }}>
        <h3 style={{ marginTop: 0, color: currentTextColor }}>📋 Upcoming Calendar Events</h3>

        {loading ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "40px 0" }}>
            <div style={{ width: "40px", height: "40px", border: "4px solid #e2e8f0", borderTop: "4px solid #ec4899", borderRadius: "50%", animation: "spin 1s linear infinite" }}></div>
            <p style={{ color: currentSubTextColor }}>Loading...</p>
          </div>
        ) : meetings.length === 0 ? (
          <p style={{ color: currentSubTextColor, textAlign: "center", padding: "40px 0" }}>No upcoming meetings scheduled.</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={styles.table}>
              <thead>
                <tr style={{ backgroundColor: isDarkMode ? "#151f32" : "#f1f5f9" }}>
                  <th style={{ ...styles.th, color: currentSubTextColor, borderBottom: borderLine }}>Client / Purpose</th>
                  <th style={{ ...styles.th, color: currentSubTextColor, borderBottom: borderLine }}>Date</th>
                  <th style={{ ...styles.th, color: currentSubTextColor, borderBottom: borderLine }}>Time Slot</th>
                  <th style={{ ...styles.th, color: currentSubTextColor, borderBottom: borderLine }}>Medium</th>
                  <th style={{ ...styles.th, color: currentSubTextColor, borderBottom: borderLine }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {meetings.map((meet) => (
                  <tr key={meet.id} style={{ borderBottom: borderLine }}>
                    <td style={{ padding: "14px", fontWeight: "bold", color: isDarkMode ? "#ec4899" : "#334155" }}>
                      {meet.clientName}
                    </td>
                    <td style={{ ...styles.td, color: currentTextColor }}>{meet.date}</td>
                    <td style={styles.td}>
                      <span style={{ ...styles.timeBadge, color: currentTextColor }}>{meet.time}</span>
                    </td>
                    <td style={styles.td}>
                      <span style={{ ...styles.badge, backgroundColor: meet.type === "Online" ? "rgba(16, 185, 129, 0.15)" : "rgba(245, 158, 11, 0.15)", color: meet.type === "Online" ? "#10b981" : "#f59e0b" }}>
                        {meet.type === "Online" ? "🌐" : "🤝"} {meet.type}
                      </span>
                    </td>
                    <td style={styles.td}>
                      <button onClick={() => deleteMeeting(meet.id)} style={styles.deleteBtn}>🗑️ Cancel</button>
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
  meetingsWrapper: {
    padding: "10px 0px 30px 0px",
    flex: 1,
    width: "100%",
    boxSizing: "border-box",
    fontFamily: "Arial, sans-serif",
    transition: "background-color 0.3s ease"
  },
  headerContainer: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 24px", borderRadius: "12px", marginBottom: "25px", boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)" },
  headerTitle: { margin: "0 0 4px 0", fontSize: "28px", fontWeight: "bold" },
  themeButton: { border: "none", padding: "12px 20px", borderRadius: "30px", cursor: "pointer", fontSize: "14px", fontWeight: "bold", boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)" },
  formCard: { padding: "20px", borderRadius: "12px", boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.05)", marginBottom: "25px" },
  form: { display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center" },
  input: { padding: "12px", borderRadius: "6px", fontSize: "14px", flex: 1, minWidth: "160px", outline: "none" },
  select: { padding: "12px", borderRadius: "6px", fontSize: "14px", cursor: "pointer", minWidth: "150px", outline: "none" },
  button: { padding: "12px 22px", backgroundColor: "#3b82f6", color: "white", border: "none", borderRadius: "6px", fontWeight: "bold", cursor: "pointer" },
  deleteBtn: { padding: "6px 12px", backgroundColor: "#ef4444", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "13px", fontWeight: "bold" },
  tableCard: { padding: "20px", borderRadius: "12px", boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.05)" },
  table: { width: "100%", borderCollapse: "collapse", textAlign: "left" },
  th: { padding: "14px", fontWeight: "600", fontSize: "13px", textTransform: "uppercase", letterSpacing: "0.5px" },
  td: { padding: "14px", fontSize: "14px" },
  badge: { padding: "4px 10px", borderRadius: "6px", fontSize: "12px", fontWeight: "bold" },
  timeBadge: { padding: "4px 8px", backgroundColor: "rgba(148, 163, 184, 0.15)", borderRadius: "6px", fontSize: "13px" }
};

export default Meetings;