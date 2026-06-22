// src/pages/Dashboard.jsx
import React, { useState, useEffect } from "react";

function Dashboard() {
  const [stats, setStats] = useState({
    total_customers: 0,
    total_leads: 0,
    conversion_rate: "0%",
    active_tasks: 0,
    total_meetings: 0
  });
  const [loading, setLoading] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem("crm_theme") !== "light";
  });

  const toggleDarkMode = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    localStorage.setItem("crm_theme", newMode ? "dark" : "light");
  };

  const toggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  // ✅ BACKEND FIRST
  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await fetch("http://localhost:8000/api/dashboard/stats");
      if (response.ok) {
        const data = await response.json();
        setStats({
          total_customers: data.total_customers || 0,
          total_leads: data.total_leads || 0,
          conversion_rate: data.conversion_rate || "0%",
          active_tasks: data.active_tasks || 0,
          total_meetings: data.total_meetings || 0
        });
        setLastUpdated(new Date());
      } else {
        loadFromStorage();
      }
    } catch (error) {
      console.error("❌ API Error, using localStorage:", error);
      loadFromStorage();
    } finally {
      setLoading(false);
    }
  };

  // 📦 Fallback — localStorage
  const loadFromStorage = () => {
    try {
      const customers = JSON.parse(localStorage.getItem("crm_customers") || "[]");
      const leads = JSON.parse(localStorage.getItem("crm_leads") || "[]");
      const tasks = JSON.parse(localStorage.getItem("crm_tasks") || "[]");
      const meetings = JSON.parse(localStorage.getItem("crm_meetings") || "[]");

      const wonLeads = leads.filter(l => l.stage === 'Won' || l.status === 'Won').length;
      const conversionRate = leads.length > 0 ? ((wonLeads / leads.length) * 100).toFixed(1) + "%" : "0%";
      const pendingTasks = tasks.filter(t => t.status !== 'Completed').length;

      setStats({
        total_customers: customers.length,
        total_leads: leads.length,
        conversion_rate: conversionRate,
        active_tasks: pendingTasks,
        total_meetings: meetings.length
      });
      setLastUpdated(new Date());
    } catch (e) {
      console.error("Storage error:", e);
    }
  };

  // 🔄 Auto-refresh every 10 seconds
  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 10000);
    return () => clearInterval(interval);
  }, []);

  // Theme colors
  const currentCardBg = isDarkMode ? "#1e293b" : "#ffffff";
  const currentTextColor = isDarkMode ? "#ffffff" : "#0f172a";
  const currentSubTextColor = isDarkMode ? "#94a3b8" : "#475569";
  const borderLine = isDarkMode ? "1px solid #334155" : "1px solid #e2e8f0";
  const currentBg = isDarkMode ? "#0b0f19" : "#f1f5f9";

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning ☀️";
    if (hour < 17) return "Good Afternoon 🌤️";
    return "Good Evening 🌙";
  };

  const quickActions = [
    { icon: "👤", label: "Add Customer", color: "#38bdf8", path: "/customers" },
    { icon: "🔥", label: "Add Lead", color: "#f59e0b", path: "/leads" },
    { icon: "✅", label: "Create Task", color: "#10b981", path: "/tasks" },
    { icon: "📅", label: "Schedule Meeting", color: "#ec4899", path: "/meetings" },
  ];

  return (
    <div style={{ padding: "20px", flex: 1, minHeight: "100vh", backgroundColor: currentBg }}>

      {/* Header */}
      <div style={{ padding: "15px 20px", borderRadius: "12px", marginBottom: "25px", backgroundColor: currentCardBg, border: borderLine }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "15px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
            <button onClick={toggleSidebar} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: currentTextColor }}>
              {sidebarCollapsed ? "☰" : "◀"}
            </button>
            <div>
              <h1 style={{ margin: 0, fontSize: "24px", fontWeight: "700", color: currentTextColor }}>📊 Executive Dashboard</h1>
              <p style={{ margin: 0, fontSize: "14px", color: currentSubTextColor }}>
                Updated: {lastUpdated.toLocaleTimeString()}
              </p>
            </div>
          </div>
          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <button onClick={fetchStats} style={{ padding: "8px 16px", borderRadius: "8px", border: "none", cursor: "pointer", backgroundColor: isDarkMode ? "#334155" : "#e2e8f0", color: currentTextColor, fontWeight: "600" }}>
              🔄 Refresh
            </button>
            <button onClick={toggleDarkMode} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: currentTextColor }}>
              {isDarkMode ? "☀️" : "🌙"}
            </button>
          </div>
        </div>
      </div>

      {/* Welcome Card */}
      <div style={{ padding: "25px 30px", borderRadius: "12px", marginBottom: "25px", backgroundColor: currentCardBg, border: borderLine }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "20px" }}>
          <div>
            <h2 style={{ margin: "0 0 8px 0", fontSize: "28px", fontWeight: "700", color: currentTextColor }}>
              {getGreeting()}! 👋
            </h2>
            <p style={{ margin: "0 0 12px 0", fontSize: "15px", color: currentSubTextColor }}>
              Welcome back to your CRM dashboard.
            </p>
            <div style={{ display: "flex", gap: "20px", fontSize: "14px", flexWrap: "wrap" }}>
              <span style={{ color: currentSubTextColor }}>
                📅 {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </span>
              <span style={{ color: currentSubTextColor }}>
                ⏰ {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
            </div>
          </div>
          <div style={{ fontSize: "50px", opacity: 0.8 }}>🚀</div>
        </div>
      </div>

      {/* Metrics Grid — now 5 cards including Meetings */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "20px", marginBottom: "25px" }}>
        {[
          { label: "Total Customers", val: stats.total_customers, icon: "👥", color: "#38bdf8" },
          { label: "Active Leads", val: stats.total_leads, icon: "🔥", color: "#f59e0b" },
          { label: "Conversion Rate", val: stats.conversion_rate, icon: "📈", color: "#8b5cf6" },
          { label: "Pending Tasks", val: stats.active_tasks, icon: "📌", color: "#10b981" },
          { label: "Total Meetings", val: stats.total_meetings, icon: "📅", color: "#ec4899" },
        ].map((item, idx) => (
          <div key={idx} style={{ padding: "25px", borderRadius: "12px", backgroundColor: currentCardBg, border: borderLine, borderLeft: `5px solid ${item.color}` }}>
            <span style={{ fontSize: "28px", marginBottom: "10px", display: "block" }}>{item.icon}</span>
            <h3 style={{ margin: 0, fontSize: "13px", fontWeight: "600", textTransform: "uppercase", color: currentSubTextColor }}>{item.label}</h3>
            <p style={{ fontSize: "32px", fontWeight: "bold", margin: "10px 0 0 0", color: currentTextColor }}>
              {loading ? "..." : item.val}
            </p>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div style={{ padding: "20px 25px", borderRadius: "12px", marginBottom: "25px", backgroundColor: currentCardBg, border: borderLine }}>
        <h3 style={{ margin: "0 0 15px 0", fontSize: "18px", fontWeight: "600", color: currentTextColor }}>⚡ Quick Actions</h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "12px" }}>
          {quickActions.map((action, idx) => (
            <button key={idx} onClick={() => window.location.href = action.path} style={{ padding: "14px 20px", borderRadius: "8px", border: borderLine, display: "flex", alignItems: "center", gap: "10px", fontSize: "14px", fontWeight: "500", cursor: "pointer", backgroundColor: isDarkMode ? "#0b0f19" : "#f8fafc", color: currentTextColor, borderLeft: `3px solid ${action.color}` }}>
              <span style={{ fontSize: "20px" }}>{action.icon}</span>
              {action.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ textAlign: "center", padding: "20px 0 10px 0", borderTop: "1px solid #e2e8f0" }}>
        <p style={{ color: currentSubTextColor, fontSize: "12px" }}>© 2026 CRM 360 • All rights reserved</p>
      </div>
    </div>
  );
}

export default Dashboard;