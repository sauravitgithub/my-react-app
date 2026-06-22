// src/components/Sidebar.jsx
import React from "react";

function Sidebar({ activePage, setActivePage, onLogout }) {
  // ✅ Always reads the real logged-in user from backend JWT response
  const userName = localStorage.getItem("username") || "User";
  const userRole = localStorage.getItem("role") || "Employee";
  const avatarInitial = userName.charAt(0).toUpperCase();

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: "📊" },
    { id: "customers", label: "Customers", icon: "👥" },
    { id: "leads", label: "Leads", icon: "🔥" },
    { id: "tasks", label: "Tasks", icon: "📌" },
    { id: "meetings", label: "Meetings", icon: "📅" },
  ];

  return (
    <div style={styles.sidebarContainer}>
      <div>
        <div style={styles.brandSection}>
          <span style={styles.brandIcon}>🚀</span>
          <h2 style={styles.brandName}>CRM 360</h2>
        </div>

        {/* ✅ Shows whoever actually logged in — no hardcoded name */}
        <div style={styles.userSection}>
          <div style={styles.avatar}>{avatarInitial}</div>
          <div>
            <h4 style={styles.userName}>{userName}</h4>
            <span style={styles.userRoleBadge}>🛡️ {userRole}</span>
          </div>
        </div>

        <nav style={styles.navMenu}>
          {menuItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <div
                key={item.id}
                onClick={() => setActivePage && setActivePage(item.id)}
                style={{
                  ...styles.navItem,
                  backgroundColor: isActive ? "#1e293b" : "transparent",
                  color: isActive ? "#38bdf8" : "#94a3b8",
                  borderLeft: isActive ? "4px solid #38bdf8" : "4px solid transparent",
                }}
              >
                <span style={styles.menuIcon}>{item.icon}</span>
                <span style={styles.menuLabel}>{item.label}</span>
              </div>
            );
          })}
        </nav>
      </div>

      <div>
        <div style={styles.geoWidget}>
          <p style={styles.geoTitle}>📍 EMPLOYEE GEO-TRACKING</p>
          <button
            onClick={() => {
              if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                  (pos) => alert(`📡 GPS Sync!\n\nLat: ${pos.coords.latitude}\nLng: ${pos.coords.longitude}`),
                  () => alert("Please enable GPS permissions!")
                );
              } else {
                alert("Geolocation not supported.");
              }
            }}
            style={styles.geoButton}
          >
            📡 Send Live GPS Sync
          </button>
        </div>

        <button
          onClick={() => {
            if (window.confirm("Are you sure you want to log out?")) {
              if (onLogout) onLogout();
            }
          }}
          style={styles.logoutButton}
        >
          🚪 Logout Account
        </button>
      </div>
    </div>
  );
}

const styles = {
  sidebarContainer: { width: "260px", height: "100vh", backgroundColor: "#0f172a", color: "#ffffff", position: "fixed", left: 0, top: 0, display: "flex", flexDirection: "column", justifyContent: "space-between", boxShadow: "4px 0 10px rgba(0,0,0,0.2)", fontFamily: "Arial, sans-serif", zIndex: 1000 },
  brandSection: { display: "flex", alignItems: "center", gap: "12px", padding: "24px 20px", borderBottom: "1px solid #1e293b" },
  brandIcon: { fontSize: "24px" },
  brandName: { margin: 0, fontSize: "22px", fontWeight: "bold", letterSpacing: "0.5px", color: "#38bdf8" },
  userSection: { display: "flex", alignItems: "center", gap: "12px", padding: "15px", backgroundColor: "#1e293b", margin: "15px", borderRadius: "10px", border: "1px solid #334155" },
  avatar: { width: "42px", height: "42px", borderRadius: "50%", backgroundColor: "#38bdf8", color: "#0f172a", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", fontSize: "18px", flexShrink: 0 },
  userName: { margin: 0, fontSize: "14px", fontWeight: "bold", color: "#f8fafc", maxWidth: "150px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  userRoleBadge: { fontSize: "11px", color: "#38bdf8", fontWeight: "700", backgroundColor: "rgba(56,189,248,0.15)", padding: "2px 8px", borderRadius: "6px", marginTop: "5px", display: "inline-block" },
  navMenu: { display: "flex", flexDirection: "column", gap: "6px", padding: "10px 15px" },
  navItem: { display: "flex", alignItems: "center", gap: "14px", padding: "12px 15px", borderRadius: "8px", cursor: "pointer", transition: "all 0.2s ease-in-out", fontWeight: "600", fontSize: "15px" },
  menuIcon: { fontSize: "18px" },
  menuLabel: { flex: 1 },
  geoWidget: { padding: "12px", margin: "15px", backgroundColor: "#1e293b", borderRadius: "10px", border: "1px solid #334155" },
  geoTitle: { margin: "0 0 8px 0", fontSize: "11px", color: "#94a3b8", fontWeight: "bold", letterSpacing: "0.5px" },
  geoButton: { width: "100%", padding: "10px", backgroundColor: "#10b981", color: "white", border: "none", borderRadius: "6px", fontWeight: "bold", cursor: "pointer", fontSize: "13px" },
  logoutButton: { width: "calc(100% - 30px)", margin: "0 15px 20px 15px", padding: "12px", backgroundColor: "#ef4444", color: "white", border: "none", borderRadius: "8px", fontWeight: "bold", cursor: "pointer", fontSize: "14px", textAlign: "center" }
};

export default Sidebar;