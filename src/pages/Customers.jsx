// src/pages/Customers.jsx
import React, { useState, useEffect } from "react";

const BASE_URL = "http://localhost:8000";

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Client");
  const [status, setStatus] = useState("Active");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);
  const [showForm, setShowForm] = useState(false);
  const [backendOnline, setBackendOnline] = useState(false);

  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem("crm_theme");
    return savedTheme ? savedTheme === "dark" : true;
  });

  // ✅ ALWAYS Admin — change this if you have login system
  const currentUserRole = "Admin";
  const canEdit = true;

  const currentCardBg   = isDarkMode ? "#1e293b" : "#ffffff";
  const currentTextColor    = isDarkMode ? "#ffffff" : "#0f172a";
  const currentSubTextColor = isDarkMode ? "#94a3b8" : "#475569";
  const borderLine      = isDarkMode ? "1px solid #334155" : "1px solid #e2e8f0";
  const currentBg       = isDarkMode ? "#0b0f19" : "#f1f5f9";
  const currentInputBg  = isDarkMode ? "#151f32" : "#f8fafc";
  const hoverBg         = isDarkMode ? "#334155" : "#f1f5f9";

  const toggleTheme = () => {
    const next = !isDarkMode;
    setIsDarkMode(next);
    localStorage.setItem("crm_theme", next ? "dark" : "light");
  };

  const initialCustomers = [
    { id: 1,  name: "Rahul Kulkarni", email: "rahulkulkarni76@gmail.com", role: "Client",    status: "Active",   lastInteraction: "2026-06-19", created_at: "2026-06-01" },
    { id: 2,  name: "Kajal Singh",    email: "kajalsingh@gmail.com",      role: "Client",    status: "Active",   lastInteraction: "2026-06-18", created_at: "2026-06-02" },
    { id: 3,  name: "Raj Mishra",     email: "rajmishra776@gmail.com",    role: "Corporate", status: "Inactive", lastInteraction: "2026-06-15", created_at: "2026-05-28" },
    { id: 4,  name: "Sonia Pawar",    email: "soniapawar@yahoo.com",      role: "Client",    status: "Active",   lastInteraction: "2026-06-20", created_at: "2026-06-10" },
    { id: 5,  name: "Amit Sharma",    email: "amitsharma@gmail.com",      role: "VIP",       status: "Active",   lastInteraction: "2026-06-20", created_at: "2026-06-05" },
    { id: 6,  name: "Priya Nair",     email: "priyanair@gmail.com",       role: "Corporate", status: "Active",   lastInteraction: "2026-06-17", created_at: "2026-06-08" },
    { id: 7,  name: "Vikram Joshi",   email: "vikramjoshi@gmail.com",     role: "VIP",       status: "Active",   lastInteraction: "2026-06-16", created_at: "2026-06-12" },
    { id: 8,  name: "Meera Desai",    email: "meeradesai@yahoo.com",      role: "Client",    status: "Pending",  lastInteraction: "2026-06-14", created_at: "2026-06-15" },
    { id: 9,  name: "Arjun Mehta",    email: "arjunmehta@gmail.com",      role: "Corporate", status: "Active",   lastInteraction: "2026-06-20", created_at: "2026-06-16" },
    { id: 10, name: "Divya Kapoor",   email: "divyakapoor@gmail.com",     role: "Client",    status: "Active",   lastInteraction: "2026-06-21", created_at: "2026-06-18" },
  ];

  const saveLocal = (data) => localStorage.setItem("crm_customers", JSON.stringify(data));

  // ✅ BACKEND FIRST
  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/api/customers`);
      if (!res.ok) throw new Error("Backend error");
      const data = await res.json();
      setBackendOnline(true);
      setCustomers(data);
      setFilteredCustomers(data);
      saveLocal(data);
    } catch (err) {
      setBackendOnline(false);
      console.warn("Backend offline, using localStorage fallback");
      const saved = localStorage.getItem("crm_customers");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (parsed.length > 0) {
            setCustomers(parsed);
            setFilteredCustomers(parsed);
            setLoading(false);
            return;
          }
        } catch (e) {}
      }
      setCustomers(initialCustomers);
      setFilteredCustomers(initialCustomers);
      saveLocal(initialCustomers);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCustomers(); }, []);

  useEffect(() => {
    const results = customers.filter(c =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredCustomers(results);
    setCurrentPage(1);
  }, [searchTerm, customers]);

  const showMsg = (text, type = "success") => {
    setMessage(text);
    setMessageType(type);
    setTimeout(() => setMessage(""), 3000);
  };

  const resetForm = () => {
    setName(""); setEmail(""); setRole("Client"); setStatus("Active");
    setIsEditing(false); setEditId(null); setShowForm(false);
  };

  // ✅ ADD / EDIT — Backend first
  const handleSubmit = async () => {
    if (!name.trim() || !email.trim()) {
      showMsg("⚠️ Name and Email are required!", "error");
      return;
    }
    setLoading(true);
    const payload = { name: name.trim(), email: email.trim(), role, status };

    try {
      const url    = isEditing ? `${BASE_URL}/api/customers/${editId}` : `${BASE_URL}/api/customers`;
      const method = isEditing ? "PUT" : "POST";
      const res    = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Backend error");
      await fetchCustomers();
      showMsg(isEditing ? "✅ Customer updated!" : "✅ Customer added!");
      resetForm();
    } catch (err) {
      // Fallback to localStorage
      let updated;
      if (!isEditing) {
        const newC = {
          ...payload,
          id: customers.length > 0 ? Math.max(...customers.map(c => c.id)) + 1 : 1,
          lastInteraction: new Date().toISOString().split("T")[0],
          created_at: new Date().toISOString().split("T")[0],
        };
        updated = [...customers, newC];
        showMsg("✅ Customer added! (offline)");
      } else {
        updated = customers.map(c => c.id === editId ? { ...c, ...payload } : c);
        showMsg("✅ Customer updated! (offline)");
      }
      setCustomers(updated);
      setFilteredCustomers(updated);
      saveLocal(updated);
      resetForm();
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (cust) => {
    setIsEditing(true);
    setEditId(cust.id);
    setName(cust.name);
    setEmail(cust.email);
    setRole(cust.role || "Client");
    setStatus(cust.status || "Active");
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ✅ DELETE — Backend first
  const deleteCustomer = async (id) => {
    if (!window.confirm("⚠️ Delete this customer?")) return;
    try {
      const res = await fetch(`${BASE_URL}/api/customers/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Backend error");
      await fetchCustomers();
      showMsg("🗑️ Customer deleted!", "delete");
    } catch (err) {
      const updated = customers.filter(c => c.id !== id);
      setCustomers(updated);
      setFilteredCustomers(updated);
      saveLocal(updated);
      showMsg("🗑️ Customer deleted! (offline)", "delete");
    }
  };

  const viewCustomer = (c) => { setSelectedCustomer(c); setShowModal(true); };

  // Pagination
  const indexOfLast  = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentItems = filteredCustomers.slice(indexOfFirst, indexOfLast);
  const totalPages   = Math.ceil(filteredCustomers.length / itemsPerPage);

  const getStatusColor = (s) => ({ Active: "#10b981", Inactive: "#ef4444", Pending: "#f59e0b" }[s] || "#6b7280");

  const getRoleStyle = (r) => {
    if (r === "VIP")       return { bg: isDarkMode ? "rgba(245,158,11,0.2)"  : "#fef3c7", color: "#d97706" };
    if (r === "Corporate") return { bg: isDarkMode ? "rgba(139,92,246,0.2)" : "#ede9fe", color: "#7c3aed" };
    return                        { bg: isDarkMode ? "rgba(56,189,248,0.2)"  : "#e0f2fe", color: isDarkMode ? "#38bdf8" : "#0369a1" };
  };

  const msgColors = {
    success: { bg: "#dbeafe", color: "#1d4ed8" },
    delete:  { bg: "#fce7f3", color: "#be185d" },
    error:   { bg: "#fee2e2", color: "#dc2626" },
  };

  const totalCustomers  = customers.length;
  const activeCustomers = customers.filter(c => c.status === "Active").length;
  const newCustomers    = customers.filter(c => {
    const weekAgo = new Date(); weekAgo.setDate(weekAgo.getDate() - 7);
    return new Date(c.created_at) > weekAgo;
  }).length;

  return (
    <div style={{ padding: "20px", flex: 1, minHeight: "100vh", backgroundColor: currentBg, boxSizing: "border-box" }}>

      {/* ── Header ── */}
      <div style={{ padding: "16px 20px", borderRadius: "12px", marginBottom: "20px", backgroundColor: currentCardBg, border: borderLine, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: "22px", fontWeight: "700", color: currentTextColor }}>👥 Customer Management</h1>
          <p style={{ margin: "4px 0 0", fontSize: "13px", color: currentSubTextColor }}>
            Manage client records • {totalCustomers} total customers
            <span style={{ marginLeft: "10px", fontSize: "11px", padding: "2px 8px", borderRadius: "10px", backgroundColor: backendOnline ? "#10b98120" : "#ef444420", color: backendOnline ? "#10b981" : "#ef4444", fontWeight: "600" }}>
              {backendOnline ? "🟢 Backend Online" : "🔴 Offline Mode"}
            </span>
          </p>
        </div>
        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          <button
            onClick={() => { resetForm(); setShowForm(true); }}
            style={{ padding: "10px 20px", backgroundColor: "#10b981", color: "white", border: "none", borderRadius: "8px", fontWeight: "700", cursor: "pointer", fontSize: "14px" }}
          >
            ➕ Add Customer
          </button>
          <button
            onClick={toggleTheme}
            style={{ border: "none", padding: "10px 14px", borderRadius: "30px", cursor: "pointer", fontSize: "16px", backgroundColor: isDarkMode ? "#38bdf8" : "#0f172a", color: isDarkMode ? "#0f172a" : "#ffffff" }}
          >
            {isDarkMode ? "☀️" : "🌙"}
          </button>
        </div>
      </div>

      {/* ── Stats ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "16px", marginBottom: "20px" }}>
        {[
          { label: "Total Customers", value: totalCustomers,  icon: "👥", color: "#38bdf8" },
          { label: "Active Customers", value: activeCustomers, icon: "✅", color: "#10b981" },
          { label: "New This Week",    value: newCustomers,    icon: "🆕", color: "#8b5cf6" },
        ].map((stat, idx) => (
          <div key={idx} style={{ padding: "18px 20px", borderRadius: "12px", backgroundColor: currentCardBg, border: borderLine, borderLeft: `5px solid ${stat.color}` }}>
            <span style={{ fontSize: "22px" }}>{stat.icon}</span>
            <p style={{ margin: "6px 0 2px", fontSize: "12px", fontWeight: "600", textTransform: "uppercase", color: currentSubTextColor }}>{stat.label}</p>
            <p style={{ margin: 0, fontSize: "26px", fontWeight: "bold", color: currentTextColor }}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* ── Search ── */}
      <div style={{ padding: "14px 18px", borderRadius: "12px", marginBottom: "20px", backgroundColor: currentCardBg, border: borderLine, display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
        <input
          type="text"
          placeholder="🔍 Search by name or email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ flex: 1, padding: "11px 15px", borderRadius: "8px", border: borderLine, fontSize: "14px", outline: "none", backgroundColor: currentInputBg, color: currentTextColor, minWidth: "180px" }}
        />
        <span style={{ color: currentSubTextColor, fontSize: "13px", whiteSpace: "nowrap" }}>{filteredCustomers.length} results</span>
      </div>

      {/* ── Message ── */}
      {message && (
        <div style={{ padding: "12px 18px", borderRadius: "8px", marginBottom: "16px", fontSize: "14px", fontWeight: "600", backgroundColor: msgColors[messageType]?.bg, color: msgColors[messageType]?.color }}>
          {message}
        </div>
      )}

      {/* ── Add / Edit Form ── */}
      {showForm && (
        <div style={{ padding: "20px", borderRadius: "12px", backgroundColor: currentCardBg, border: `2px solid ${isEditing ? "#3b82f6" : "#10b981"}`, marginBottom: "20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <h3 style={{ margin: 0, color: currentTextColor }}>{isEditing ? "✏️ Edit Customer" : "➕ Add New Customer"}</h3>
            <button onClick={resetForm} style={{ background: "none", border: "none", fontSize: "22px", cursor: "pointer", color: currentSubTextColor }}>✕</button>
          </div>
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            <input
              type="text"
              placeholder="Full Name *"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={{ flex: "1 1 200px", padding: "12px 15px", borderRadius: "8px", border: borderLine, fontSize: "14px", outline: "none", backgroundColor: currentInputBg, color: currentTextColor }}
            />
            <input
              type="email"
              placeholder="Email Address *"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ flex: "1 1 200px", padding: "12px 15px", borderRadius: "8px", border: borderLine, fontSize: "14px", outline: "none", backgroundColor: currentInputBg, color: currentTextColor }}
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              style={{ flex: "1 1 140px", padding: "12px 15px", borderRadius: "8px", border: borderLine, fontSize: "14px", outline: "none", backgroundColor: currentInputBg, color: currentTextColor, cursor: "pointer" }}
            >
              <option value="Client">Client</option>
              <option value="VIP">VIP</option>
              <option value="Corporate">Corporate</option>
            </select>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              style={{ flex: "1 1 130px", padding: "12px 15px", borderRadius: "8px", border: borderLine, fontSize: "14px", outline: "none", backgroundColor: currentInputBg, color: currentTextColor, cursor: "pointer" }}
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              <option value="Pending">Pending</option>
            </select>
            <button
              onClick={handleSubmit}
              disabled={loading}
              style={{ padding: "12px 24px", backgroundColor: isEditing ? "#3b82f6" : "#10b981", color: "white", border: "none", borderRadius: "8px", fontWeight: "700", cursor: "pointer", fontSize: "14px", minWidth: "140px" }}
            >
              {loading ? "⏳ Saving..." : isEditing ? "💾 Update" : "➕ Add Customer"}
            </button>
            {isEditing && (
              <button onClick={resetForm} style={{ padding: "12px 20px", backgroundColor: "#64748b", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600" }}>
                Cancel
              </button>
            )}
          </div>
        </div>
      )}

      {/* ── Table ── */}
      <div style={{ padding: "20px", borderRadius: "12px", backgroundColor: currentCardBg, border: borderLine }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "10px" }}>
          <h3 style={{ margin: 0, color: currentTextColor }}>📋 Customers</h3>
          <div style={{ display: "flex", gap: "10px" }}>
            <button
              onClick={fetchCustomers}
              style={{ padding: "8px 14px", borderRadius: "8px", border: borderLine, cursor: "pointer", fontSize: "13px", fontWeight: "600", backgroundColor: isDarkMode ? "#334155" : "#f1f5f9", color: currentTextColor }}
            >
              🔄 Refresh
            </button>
            <button
              onClick={() => {
                if (!filteredCustomers.length) return alert("No data!");
                const csv = [["ID","Name","Email","Role","Status"].join(","), ...filteredCustomers.map(c => [c.id,c.name,c.email,c.role,c.status].join(","))].join("\n");
                const a = document.createElement("a");
                a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
                a.download = `customers_${new Date().toISOString().split("T")[0]}.csv`;
                a.click();
              }}
              style={{ padding: "8px 14px", borderRadius: "8px", border: borderLine, cursor: "pointer", fontSize: "13px", fontWeight: "600", backgroundColor: isDarkMode ? "#334155" : "#f1f5f9", color: currentTextColor }}
            >
              📥 Export CSV
            </button>
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: "50px 0", color: currentSubTextColor }}>
            <div style={{ fontSize: "30px", marginBottom: "10px" }}>⏳</div>
            <p style={{ margin: 0 }}>Loading customers...</p>
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div style={{ textAlign: "center", padding: "50px 0", color: currentSubTextColor }}>
            <p style={{ fontSize: "40px", margin: "0 0 10px" }}>🔍</p>
            <p style={{ margin: 0 }}>{searchTerm ? "No matches found." : "No customers. Click ➕ Add Customer!"}</p>
          </div>
        ) : (
          <>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                <thead>
                  <tr style={{ backgroundColor: isDarkMode ? "#151f32" : "#f8fafc" }}>
                    {["ID", "Name", "Email", "Role", "Status", "Actions"].map(h => (
                      <th key={h} style={{ padding: "13px 16px", fontSize: "12px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.5px", color: currentSubTextColor, borderBottom: borderLine }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {currentItems.map((cust) => {
                    const rs = getRoleStyle(cust.role);
                    return (
                      <tr
                        key={cust.id}
                        style={{ borderBottom: borderLine, transition: "background 0.15s" }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = hoverBg}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                      >
                        <td style={{ padding: "13px 16px", fontSize: "14px", color: currentSubTextColor }}>{cust.id}</td>
                        <td style={{ padding: "13px 16px", fontSize: "14px", fontWeight: "600" }}>
                          <span style={{ cursor: "pointer", color: isDarkMode ? "#38bdf8" : "#1d4ed8" }} onClick={() => viewCustomer(cust)}>
                            {cust.name}
                          </span>
                        </td>
                        <td style={{ padding: "13px 16px", fontSize: "14px", color: currentTextColor }}>{cust.email}</td>
                        <td style={{ padding: "13px 16px" }}>
                          <span style={{ padding: "4px 12px", borderRadius: "6px", fontSize: "12px", fontWeight: "600", backgroundColor: rs.bg, color: rs.color }}>
                            {cust.role || "Client"}
                          </span>
                        </td>
                        <td style={{ padding: "13px 16px" }}>
                          <span style={{ padding: "4px 12px", borderRadius: "6px", fontSize: "12px", fontWeight: "600", display: "inline-block", backgroundColor: `${getStatusColor(cust.status)}25`, color: getStatusColor(cust.status) }}>
                            ● {cust.status || "Active"}
                          </span>
                        </td>
                        <td style={{ padding: "13px 16px", whiteSpace: "nowrap" }}>
                          <button
                            onClick={() => viewCustomer(cust)}
                            style={{ marginRight: "6px", padding: "6px 12px", backgroundColor: isDarkMode ? "#334155" : "#f1f5f9", color: currentTextColor, border: borderLine, borderRadius: "6px", cursor: "pointer", fontSize: "12px", fontWeight: "600" }}
                          >
                            👁️ View
                          </button>
                          <button
                            onClick={() => startEdit(cust)}
                            style={{ marginRight: "6px", padding: "6px 12px", backgroundColor: "#3b82f6", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "12px", fontWeight: "600" }}
                          >
                            ✏️ Edit
                          </button>
                          <button
                            onClick={() => deleteCustomer(cust.id)}
                            style={{ padding: "6px 12px", backgroundColor: "#ef4444", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "12px", fontWeight: "600" }}
                          >
                            🗑️ Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div style={{ display: "flex", justifyContent: "center", gap: "8px", marginTop: "20px", flexWrap: "wrap" }}>
                <button onClick={() => setCurrentPage(p => Math.max(p-1,1))} disabled={currentPage===1} style={{ padding: "8px 14px", borderRadius: "6px", border: borderLine, cursor: "pointer", backgroundColor: "transparent", color: currentTextColor, opacity: currentPage===1?0.4:1 }}>←</button>
                {[...Array(totalPages)].map((_,idx) => (
                  <button key={idx} onClick={() => setCurrentPage(idx+1)} style={{ padding: "8px 14px", borderRadius: "6px", border: borderLine, cursor: "pointer", fontWeight: "600", backgroundColor: currentPage===idx+1?"#38bdf8":"transparent", color: currentPage===idx+1?"white":currentTextColor }}>
                    {idx+1}
                  </button>
                ))}
                <button onClick={() => setCurrentPage(p => Math.min(p+1,totalPages))} disabled={currentPage===totalPages} style={{ padding: "8px 14px", borderRadius: "6px", border: borderLine, cursor: "pointer", backgroundColor: "transparent", color: currentTextColor, opacity: currentPage===totalPages?0.4:1 }}>→</button>
              </div>
            )}
          </>
        )}
      </div>

      {/* ── Detail Modal ── */}
      {showModal && selectedCustomer && (
        <div
          style={{ position: "fixed", top:0, left:0, right:0, bottom:0, backgroundColor: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}
          onClick={() => setShowModal(false)}
        >
          <div
            style={{ padding: "30px", borderRadius: "16px", maxWidth: "440px", width: "90%", position: "relative", backgroundColor: currentCardBg, border: borderLine, boxShadow: "0 20px 60px rgba(0,0,0,0.4)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <button onClick={() => setShowModal(false)} style={{ position: "absolute", top: "14px", right: "16px", background: "none", border: "none", fontSize: "22px", cursor: "pointer", color: currentSubTextColor }}>✕</button>
            <h2 style={{ margin: "0 0 20px", color: currentTextColor }}>👤 Customer Details</h2>
            {[
              ["ID",               selectedCustomer.id],
              ["Name",             selectedCustomer.name],
              ["Email",            selectedCustomer.email],
              ["Role",             selectedCustomer.role],
              ["Status",           selectedCustomer.status],
              ["Last Interaction", selectedCustomer.lastInteraction || "N/A"],
              ["Created",          selectedCustomer.created_at || "N/A"],
            ].map(([label, val]) => (
              <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: borderLine }}>
                <span style={{ color: currentSubTextColor, fontSize: "13px", fontWeight: "600" }}>{label}</span>
                <span style={{ color: label==="Status" ? getStatusColor(val) : currentTextColor, fontWeight: "600", fontSize: "14px" }}>{val}</span>
              </div>
            ))}
            <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
              <button
                onClick={() => { setShowModal(false); startEdit(selectedCustomer); }}
                style={{ flex: 1, padding: "12px", backgroundColor: "#3b82f6", color: "white", border: "none", borderRadius: "8px", fontWeight: "700", cursor: "pointer", fontSize: "14px" }}
              >
                ✏️ Edit
              </button>
              <button
                onClick={() => { setShowModal(false); deleteCustomer(selectedCustomer.id); }}
                style={{ flex: 1, padding: "12px", backgroundColor: "#ef4444", color: "white", border: "none", borderRadius: "8px", fontWeight: "700", cursor: "pointer", fontSize: "14px" }}
              >
                🗑️ Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styleSheet = document.createElement("style");
styleSheet.textContent = `
  @keyframes spin { 0%{transform:rotate(0deg)} 100%{transform:rotate(360deg)} }
  button:active { transform: scale(0.97); }
  input:focus, select:focus { box-shadow: 0 0 0 3px rgba(56,189,248,0.25); }
`;
if (!document.head.querySelector("[data-crm-styles]")) {
  styleSheet.setAttribute("data-crm-styles", "true");
  document.head.appendChild(styleSheet);
}

export default Customers;