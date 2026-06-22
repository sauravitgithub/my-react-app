// src/components/Header.jsx
function Header() {
  return (
    <div style={styles.header}>
      <div style={styles.welcomeBox}>
        <h3 style={{ margin: 0, fontSize: "20px" }}>Welcome to CRM 360 🚀</h3>
      </div>
      <button style={styles.logoutBtn}>Logout</button>
    </div>
  );
}

const styles = {
  header: {
    display: "flex",
    justifyContent: "space-between", // Left mein welcome, right mein logout
    alignItems: "center",
    padding: "20px 30px",
    backgroundColor: "white",
    borderBottom: "1px solid #e5e7eb",
  },
  welcomeBox: {
    // Kisi bhi fixed width ko hata dena taaki text break na ho
  },
  logoutBtn: {
    padding: "10px 20px",
    backgroundColor: "#ef4444",
    color: "white",
    border: "none",
    borderRadius: "6px",
    fontWeight: "bold",
    cursor: "pointer",
  }
};

export default Header;