// src/pages/Leads.jsx
import React, { useState, useEffect } from "react";

function Leads() {
  const [leads, setLeads] = useState([]);
  const [filteredLeads, setFilteredLeads] = useState([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [stage, setStage] = useState("New");
  const [source, setSource] = useState("Website");
  const [assignedTo, setAssignedTo] = useState("");
  const [followUpDate, setFollowUpDate] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showConvertModal, setShowConvertModal] = useState(false);
  const [leadToConvert, setLeadToConvert] = useState(null);

  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem("crm_theme");
    return savedTheme ? savedTheme === "dark" : true;
  });

  const currentUserRole = localStorage.getItem("role") || "Employee";

  // Demo data — last resort fallback only
  const initialLeads = [
    { id: 1, name: "Amit Sharma", email: "amitsharma@gmail.com", stage: "Contacted", source: "Website", assignedTo: "Rahul", followUpDate: "2026-06-25", created_at: "2026-06-15" },
    { id: 2, name: "Sonali Yadav", email: "sonaliyadav23@gmail.com", stage: "Proposal Sent", source: "Referral", assignedTo: "Priya", followUpDate: "2026-06-28", created_at: "2026-06-18" },
    { id: 3, name: "Radhika Sharma", email: "radhikasharma43@gmail.com", stage: "Won", source: "Social Media", assignedTo: "Amit", followUpDate: "2026-06-20", created_at: "2026-06-10" },
    { id: 4, name: "Rahul Mishra", email: "rahulmishra@yahoo.com", stage: "Lost", source: "Email", assignedTo: "Sneha", followUpDate: "2026-06-22", created_at: "2026-06-12" },
    { id: 5, name: "Shruti Patil", email: "shrutipatil@gmail.com", stage: "Won", source: "Website", assignedTo: "Rahul", followUpDate: "2026-06-21", created_at: "2026-06-14" },
  ];

  const saveToLocalStorage = (data) => {
    localStorage.setItem("crm_leads", JSON.stringify(data));
  };

  // ✅ BACKEND FIRST — localStorage and demo data are fallbacks only
  const fetchLeads = async () => {
    setLoading(true);
    try {
      const response = await fetch("http://localhost:8000/api/leads");
      if (response.ok) {
        const data = await response.json();
        setLeads(data);
        setFilteredLeads(data);
        saveToLocalStorage(data); // keep cache in sync
      } else {
        throw new Error("API error");
      }
    } catch (err) {
      console.error("API failed, falling back to localStorage:", err);

      // Fallback 1: localStorage
      const savedData = localStorage.getItem("crm_leads");
      if (savedData) {
        try {
          const parsedData = JSON.parse(savedData);
          if (parsedData.length > 0) {
            setLeads(parsedData);
            setFilteredLeads(parsedData);
            return;
          }
        } catch (e) {
          console.error("Error parsing localStorage data");
        }
      }

      // Fallback 2: demo data
      setLeads(initialLeads);
      setFilteredLeads(initialLeads);
      saveToLocalStorage(initialLeads);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  // Search filter
  useEffect(() => {
    const results = leads.filter(lead =>
      lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredLeads(results);
  }, [searchTerm, leads]);

  const toggleTheme = () => {
    const nextTheme = !isDarkMode;
    setIsDarkMode(nextTheme);
    localStorage.setItem("crm_theme", nextTheme ? "dark" : "light");
  };

  const toggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      let url = "http://localhost:8000/api/leads";
      let method = "POST";

      if (isEditing) {
        url = `http://localhost:8000/api/leads/${editId}`;
        method = "PUT";
      }

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, stage, source, assignedTo, followUpDate }),
      });

      if (response.ok) {
        const data = await response.json();
        setMessage(data.message || (isEditing ? "✅ Lead updated!" : "✅ Lead added!"));
        await fetchLeads(); // re-fetch from backend
      } else {
        throw new Error("API error");
      }
    } catch (err) {
      console.error("API failed, saving locally:", err);
      let updatedLeads;
      if (!isEditing) {
        const newLead = {
          id: leads.length > 0 ? Math.max(...leads.map(l => l.id)) + 1 : 1,
          name, email, stage, source,
          assignedTo: assignedTo || "Unassigned",
          followUpDate: followUpDate || new Date().toISOString().split('T')[0],
          created_at: new Date().toISOString().split('T')[0]
        };
        updatedLeads = [...leads, newLead];
      } else {
        updatedLeads = leads.map(l =>
          l.id === editId ? { ...l, name, email, stage, source, assignedTo, followUpDate } : l
        );
      }
      setLeads(updatedLeads);
      setFilteredLeads(updatedLeads);
      saveToLocalStorage(updatedLeads);
      setMessage(isEditing ? "✅ Lead updated!" : "✅ Lead added!");
    } finally {
      resetForm();
      setTimeout(() => setMessage(""), 3000);
      setLoading(false);
    }
  };

  const resetForm = () => {
    setName("");
    setEmail("");
    setStage("New");
    setSource("Website");
    setAssignedTo("");
    setFollowUpDate("");
    setIsEditing(false);
    setEditId(null);
  };

  const startEdit = (lead) => {
    setIsEditing(true);
    setEditId(lead.id);
    setName(lead.name);
    setEmail(lead.email);
    setStage(lead.stage);
    setSource(lead.source || "Website");
    setAssignedTo(lead.assignedTo || "");
    setFollowUpDate(lead.followUpDate || "");
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ✅ DELETE — hits backend, re-fetches fresh data
  const deleteLead = async (id) => {
    if (window.confirm("⚠️ Are you sure you want to delete this lead?")) {
      try {
        const response = await fetch(`http://localhost:8000/api/leads/${id}`, { method: "DELETE" });
        if (response.ok) {
          setMessage("🗑️ Lead deleted!");
          await fetchLeads(); // re-fetch from backend so deleted record stays gone
        } else {
          throw new Error("API error");
        }
      } catch (err) {
        console.error("API delete failed, deleting locally:", err);
        const updatedLeads = leads.filter(l => l.id !== id);
        setLeads(updatedLeads);
        setFilteredLeads(updatedLeads);
        saveToLocalStorage(updatedLeads);
        setMessage("🗑️ Lead deleted!");
      }
      setTimeout(() => setMessage(""), 3000);
    }
  };

  const convertToCustomer = (lead) => {
    setLeadToConvert(lead);
    setShowConvertModal(true);
  };

  const confirmConvert = async () => {
    try {
      // Try to delete lead from backend
      await fetch(`http://localhost:8000/api/leads/${leadToConvert.id}`, { method: "DELETE" });
    } catch (err) {
      console.error("API convert-delete failed:", err);
    }

    // Add to customers via API or localStorage
    try {
      const response = await fetch("http://localhost:8000/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: leadToConvert.name,
          email: leadToConvert.email,
          role: "Client",
          status: "Active",
        }),
      });
      if (!response.ok) throw new Error("API error");
    } catch (err) {
      // fallback: save to localStorage
      const savedCustomers = localStorage.getItem("crm_customers");
      let customers = savedCustomers ? JSON.parse(savedCustomers) : [];
      const newCustomer = {
        id: customers.length > 0 ? Math.max(...customers.map(c => c.id)) + 1 : 1,
        name: leadToConvert.name,
        email: leadToConvert.email,
        role: "Client",
        status: "Active",
        lastInteraction: new Date().toISOString().split('T')[0],
        created_at: new Date().toISOString().split('T')[0]
      };
      customers.push(newCustomer);
      localStorage.setItem("crm_customers", JSON.stringify(customers));
    }

    await fetchLeads(); // re-fetch leads from backend
    setShowConvertModal(false);
    setLeadToConvert(null);
    setMessage("✅ Lead converted to customer!");
    setTimeout(() => setMessage(""), 3000);
  };

  const viewLead = (lead) => {
    setSelectedLead(lead);
    setShowModal(true);
  };

  const getStageColor = (stage) => {
    switch(stage) {
      case 'New': return '#38bdf8';
      case 'Contacted': return '#f59e0b';
      case 'Proposal Sent': return '#8b5cf6';
      case 'Won': return '#10b981';
      case 'Lost': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getStageIcon = (stage) => {
    switch(stage) {
      case 'New': return '🆕';
      case 'Contacted': return '📞';
      case 'Proposal Sent': return '📄';
      case 'Won': return '🏆';
      case 'Lost': return '❌';
      default: return '📌';
    }
  };

  const totalLeads = leads.length;
  const wonLeads = leads.filter(l => l.stage === 'Won').length;
  const activeLeads = leads.filter(l => l.stage !== 'Won' && l.stage !== 'Lost').length;
  const conversionRate = totalLeads > 0 ? ((wonLeads / totalLeads) * 100).toFixed(1) + "%" : "0%";

  const bgColor = isDarkMode ? "#0b0f19" : "#f1f5f9";
  const cardBg = isDarkMode ? "#1e293b" : "#ffffff";
  const textColor = isDarkMode ? "#ffffff" : "#0f172a";
  const subTextColor = isDarkMode ? "#94a3b8" : "#475569";
  const borderColor = isDarkMode ? "#334155" : "#e2e8f0";

  return (
    <div style={{ padding: "20px", flex: 1, minHeight: "100vh", backgroundColor: bgColor }}>
      {/* Header */}
      <div style={{ padding: "15px 20px", borderRadius: "12px", marginBottom: "25px", backgroundColor: cardBg, border: "1px solid " + borderColor }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "15px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
            <button onClick={toggleSidebar} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: textColor }}>
              {sidebarCollapsed ? "☰" : "◀"}
            </button>
            <div>
              <h1 style={{ margin: 0, fontSize: "24px", fontWeight: "700", color: textColor }}>🔥 Sales Pipeline</h1>
              <p style={{ margin: 0, fontSize: "14px", color: subTextColor }}>Manage your sales leads • {totalLeads} total leads</p>
            </div>
          </div>
          <button onClick={toggleTheme} style={{ padding: "10px 16px", borderRadius: "30px", border: "none", cursor: "pointer", fontSize: "18px", backgroundColor: isDarkMode ? "#38bdf8" : "#0f172a", color: isDarkMode ? "#0f172a" : "#ffffff" }}>
            {isDarkMode ? "☀️" : "🌙"}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "20px", marginBottom: "25px" }}>
        {[
          { label: "Total Leads", value: totalLeads, icon: "🔥", color: "#f59e0b" },
          { label: "Active Leads", value: activeLeads, icon: "📌", color: "#38bdf8" },
          { label: "Won", value: wonLeads, icon: "🏆", color: "#10b981" },
          { label: "Conversion Rate", value: conversionRate, icon: "📈", color: "#8b5cf6" },
        ].map((stat, idx) => (
          <div key={idx} style={{ padding: "20px", borderRadius: "12px", backgroundColor: cardBg, border: "1px solid " + borderColor, borderLeft: "5px solid " + stat.color }}>
            <span style={{ fontSize: "24px" }}>{stat.icon}</span>
            <h3 style={{ margin: "8px 0 4px 0", fontSize: "13px", fontWeight: "600", textTransform: "uppercase", color: subTextColor }}>{stat.label}</h3>
            <p style={{ fontSize: "28px", fontWeight: "bold", margin: 0, color: textColor }}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Search */}
      <div style={{ padding: "15px 20px", borderRadius: "12px", marginBottom: "25px", backgroundColor: cardBg, border: "1px solid " + borderColor }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "15px", flexWrap: "wrap" }}>
          <input type="text" placeholder="🔍 Search leads..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ flex: 1, padding: "12px 16px", borderRadius: "8px", border: "1px solid " + borderColor, fontSize: "14px", outline: "none", minWidth: "200px", backgroundColor: bgColor, color: textColor }} />
          <span style={{ color: subTextColor, fontSize: "13px" }}>{filteredLeads.length} results</span>
        </div>
      </div>

      {/* Message */}
      {message && (
        <div style={{ padding: "12px 18px", borderRadius: "8px", marginBottom: "20px", fontSize: "15px", fontWeight: "500", backgroundColor: message.includes("deleted") ? "#dcfce7" : "#dbeafe", color: message.includes("deleted") ? "#15803d" : "#1d4ed8" }}>
          {message}
        </div>
      )}

      {/* Form */}
      <div style={{ padding: "20px", borderRadius: "12px", backgroundColor: cardBg, border: "1px solid " + borderColor, marginBottom: "25px" }}>
        <h3 style={{ marginTop: 0, color: textColor }}>{isEditing ? "✏️ Edit Lead" : "➕ Create New Sales Lead"}</h3>
        <form onSubmit={handleFormSubmit} style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "flex-end" }}>
          <input type="text" placeholder="Lead Name *" value={name} onChange={(e) => setName(e.target.value)} style={{ padding: "12px 16px", borderRadius: "8px", border: "1px solid " + borderColor, fontSize: "14px", flex: 1, minWidth: "160px", outline: "none", backgroundColor: bgColor, color: textColor }} required />
          <input type="email" placeholder="Email *" value={email} onChange={(e) => setEmail(e.target.value)} style={{ padding: "12px 16px", borderRadius: "8px", border: "1px solid " + borderColor, fontSize: "14px", flex: 1, minWidth: "160px", outline: "none", backgroundColor: bgColor, color: textColor }} required />
          <select value={stage} onChange={(e) => setStage(e.target.value)} style={{ padding: "12px 16px", borderRadius: "8px", border: "1px solid " + borderColor, fontSize: "14px", cursor: "pointer", minWidth: "140px", outline: "none", backgroundColor: bgColor, color: textColor }}>
            <option value="New">🆕 New</option>
            <option value="Contacted">📞 Contacted</option>
            <option value="Proposal Sent">📄 Proposal Sent</option>
            <option value="Won">🏆 Won</option>
            <option value="Lost">❌ Lost</option>
          </select>
          <select value={source} onChange={(e) => setSource(e.target.value)} style={{ padding: "12px 16px", borderRadius: "8px", border: "1px solid " + borderColor, fontSize: "14px", cursor: "pointer", minWidth: "140px", outline: "none", backgroundColor: bgColor, color: textColor }}>
            <option value="Website">🌐 Website</option>
            <option value="Referral">🤝 Referral</option>
            <option value="Social Media">📱 Social Media</option>
            <option value="Email">📧 Email</option>
            <option value="Phone">📞 Phone</option>
          </select>
          <input type="text" placeholder="Assigned To" value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)} style={{ padding: "12px 16px", borderRadius: "8px", border: "1px solid " + borderColor, fontSize: "14px", flex: 1, minWidth: "120px", outline: "none", backgroundColor: bgColor, color: textColor }} />
          <input type="date" value={followUpDate} onChange={(e) => setFollowUpDate(e.target.value)} style={{ padding: "12px 16px", borderRadius: "8px", border: "1px solid " + borderColor, fontSize: "14px", minWidth: "150px", outline: "none", backgroundColor: bgColor, color: textColor }} />
          <button type="submit" style={{ padding: "12px 24px", backgroundColor: isEditing ? "#3b82f6" : "#f59e0b", color: "white", border: "none", borderRadius: "8px", fontWeight: "600", cursor: "pointer", minWidth: "130px" }}>
            {loading ? "⏳..." : (isEditing ? "Update" : "Add Lead")}
          </button>
          {isEditing && (
            <button type="button" onClick={resetForm} style={{ padding: "12px 20px", backgroundColor: "#64748b", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600" }}>Cancel</button>
          )}
        </form>
      </div>

      {/* Table */}
      <div style={{ padding: "20px", borderRadius: "12px", backgroundColor: cardBg, border: "1px solid " + borderColor }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px", flexWrap: "wrap", gap: "10px" }}>
          <h3 style={{ color: textColor }}>📋 Active Sales Pipeline</h3>
        </div>

        {loading ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "40px 0" }}>
            <div style={{ width: "40px", height: "40px", border: "4px solid #e2e8f0", borderTop: "4px solid #f59e0b", borderRadius: "50%", animation: "spin 1s linear infinite" }}></div>
            <p style={{ color: subTextColor }}>Loading...</p>
          </div>
        ) : filteredLeads.length === 0 ? (
          <p style={{ color: subTextColor, textAlign: "center", padding: "40px 0" }}>No leads found.</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
              <thead>
                <tr style={{ backgroundColor: isDarkMode ? "#151f32" : "#f1f5f9" }}>
                  {["ID", "Name", "Email", "Stage", "Source", "Assigned To", "Actions"].map(h => (
                    <th key={h} style={{ padding: "14px 16px", color: subTextColor, borderBottom: "1px solid " + borderColor, fontWeight: "600", fontSize: "13px" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredLeads.map((lead) => (
                  <tr key={lead.id} style={{ borderBottom: "1px solid " + borderColor }}>
                    <td style={{ padding: "14px 16px", fontSize: "14px", color: textColor }}>{lead.id}</td>
                    <td style={{ padding: "14px 16px", fontSize: "14px", fontWeight: "600" }}>
                      <span style={{ cursor: "pointer", color: isDarkMode ? "#38bdf8" : "#1d4ed8" }} onClick={() => viewLead(lead)}>
                        {lead.name}
                      </span>
                    </td>
                    <td style={{ padding: "14px 16px", fontSize: "14px", color: textColor }}>{lead.email}</td>
                    <td style={{ padding: "14px 16px", fontSize: "14px" }}>
                      <span style={{ padding: "4px 12px", borderRadius: "6px", fontSize: "12px", fontWeight: "600", display: "inline-block", backgroundColor: isDarkMode ? getStageColor(lead.stage) + "20" : getStageColor(lead.stage) + "15", color: getStageColor(lead.stage) }}>
                        {getStageIcon(lead.stage)} {lead.stage}
                      </span>
                    </td>
                    <td style={{ padding: "14px 16px", fontSize: "14px", color: subTextColor }}>{lead.source || "N/A"}</td>
                    <td style={{ padding: "14px 16px", fontSize: "14px", color: textColor }}>{lead.assignedTo || "Unassigned"}</td>
                    <td style={{ padding: "14px 16px", fontSize: "14px" }}>
                      {lead.stage === "Won" ? (
                        <button onClick={() => convertToCustomer(lead)} style={{ padding: "6px 10px", backgroundColor: "#10b981", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "13px", fontWeight: "600" }}>🔄 Convert</button>
                      ) : (
                        <>
                          <button onClick={() => startEdit(lead)} style={{ marginRight: "8px", padding: "6px 10px", backgroundColor: "#3b82f6", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "14px" }}>✏️</button>
                          <button onClick={() => deleteLead(lead.id)} style={{ padding: "6px 10px", backgroundColor: "#ef4444", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "14px" }}>🗑️</button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Convert Modal */}
      {showConvertModal && leadToConvert && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div style={{ padding: "30px", borderRadius: "16px", maxWidth: "450px", width: "90%", backgroundColor: cardBg, border: "1px solid " + borderColor, position: "relative" }}>
            <button onClick={() => setShowConvertModal(false)} style={{ position: "absolute", top: "12px", right: "16px", background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: subTextColor }}>✕</button>
            <h2 style={{ color: textColor }}>🔄 Convert Lead to Customer</h2>
            <p style={{ color: subTextColor }}>Are you sure you want to convert <strong style={{ color: textColor }}>{leadToConvert.name}</strong> to a customer?</p>
            <p style={{ color: subTextColor, fontSize: "14px" }}>This will:<br />✅ Move lead to customers list<br />✅ Remove from sales pipeline</p>
            <div style={{ display: "flex", gap: "10px", marginTop: "15px" }}>
              <button onClick={() => setShowConvertModal(false)} style={{ padding: "12px 20px", backgroundColor: "#64748b", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600" }}>Cancel</button>
              <button onClick={confirmConvert} style={{ padding: "12px 24px", backgroundColor: "#10b981", color: "white", border: "none", borderRadius: "8px", fontWeight: "600", cursor: "pointer" }}>✅ Convert</button>
            </div>
          </div>
        </div>
      )}

      {/* View Modal */}
      {showModal && selectedLead && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div style={{ padding: "30px", borderRadius: "16px", maxWidth: "450px", width: "90%", backgroundColor: cardBg, border: "1px solid " + borderColor, position: "relative" }}>
            <button onClick={() => setShowModal(false)} style={{ position: "absolute", top: "12px", right: "16px", background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: subTextColor }}>✕</button>
            <h2 style={{ color: textColor }}>📋 Lead Details</h2>
            <div style={{ marginTop: "10px" }}>
              <p><strong style={{ color: textColor }}>Name:</strong> <span style={{ color: textColor }}>{selectedLead.name}</span></p>
              <p><strong style={{ color: textColor }}>Email:</strong> <span style={{ color: textColor }}>{selectedLead.email}</span></p>
              <p><strong style={{ color: textColor }}>Stage:</strong> <span style={{ color: getStageColor(selectedLead.stage) }}>{selectedLead.stage}</span></p>
              <p><strong style={{ color: textColor }}>Source:</strong> <span style={{ color: textColor }}>{selectedLead.source || "N/A"}</span></p>
              <p><strong style={{ color: textColor }}>Assigned To:</strong> <span style={{ color: textColor }}>{selectedLead.assignedTo || "Unassigned"}</span></p>
              <p><strong style={{ color: textColor }}>Follow Up:</strong> <span style={{ color: textColor }}>{selectedLead.followUpDate || "N/A"}</span></p>
              <p><strong style={{ color: textColor }}>Created:</strong> <span style={{ color: textColor }}>{selectedLead.created_at}</span></p>
            </div>
          </div>
        </div>
      )}

      {/* Spinner animation */}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export default Leads;