// src/pages/Login.jsx
import React, { useState, useEffect } from "react";

function Login() {
  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem("crm_theme") !== "light";
  });

  const toggleDarkMode = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    localStorage.setItem("crm_theme", newMode ? "dark" : "light");
  };

  // ✅ API URL
  const API_URL = "http://localhost:8000";

  // ✅ Handle Registration - Backend First
  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");

    // Validation
    if (!username || !password || !confirmPassword) {
      setError("Please fill in all fields");
      return;
    }

    if (password.length < 4) {
      setError("Password must be at least 4 characters");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match!");
      return;
    }

    setIsLoading(true);

    try {
      // 🔥 1st PRIORITY: Register in Backend
      console.log("📡 Registering user in backend...");
      const response = await fetch(`${API_URL}/api/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({
          username: username,
          password: password,
          role: "Employee"
        })
      });

      if (response.ok) {
        const data = await response.json();
        console.log("✅ User registered in backend:", data);
        setSuccessMessage("✅ Account created successfully!");
        
        // ✅ Auto-login after registration
        setTimeout(() => {
          handleAutoLogin(username, password);
        }, 1000);
      } else {
        const errorData = await response.json();
        console.error("❌ Backend registration error:", errorData);
        
        // 🔄 FALLBACK: Save to localStorage if backend fails
        console.log("📦 Saving to localStorage as fallback...");
        saveToLocalStorage(username, password);
        setSuccessMessage("✅ Account created (Offline Mode)!");
        setTimeout(() => {
          handleAutoLogin(username, password);
        }, 1000);
      }
    } catch (err) {
      console.error("❌ Backend not reachable, using localStorage:", err);
      
      // 🔄 FALLBACK: Save to localStorage
      console.log("📦 Saving to localStorage as fallback...");
      saveToLocalStorage(username, password);
      setSuccessMessage("✅ Account created (Offline Mode)!");
      setTimeout(() => {
        handleAutoLogin(username, password);
      }, 1000);
    } finally {
      setIsLoading(false);
    }
  };

  // ✅ Save to localStorage (Fallback)
  const saveToLocalStorage = (user, pass) => {
    const users = JSON.parse(localStorage.getItem("crm_users") || "[]");
    
    // Check if user already exists
    if (users.find(u => u.username === user)) {
      setError("Username already exists!");
      return;
    }

    const newUser = {
      id: Date.now(),
      username: user,
      password: pass,
      role: "Employee",
      created_at: new Date().toISOString()
    };
    
    users.push(newUser);
    localStorage.setItem("crm_users", JSON.stringify(users));
    console.log("✅ User saved to localStorage:", newUser);
  };

  // ✅ Auto login after registration
  const handleAutoLogin = async (user, pass) => {
    try {
      // 🔥 1st PRIORITY: Login via backend
      console.log("📡 Auto-login via backend...");
      const response = await fetch(`${API_URL}/token`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          username: user,
          password: pass
        })
      });

      if (response.ok) {
        const data = await response.json();
        console.log("✅ Auto-login successful:", data);
        localStorage.setItem("crm_user", user);
        localStorage.setItem("role", data.role || "Employee");
        localStorage.setItem("token", data.access_token);
        window.location.href = "/dashboard";
      } else {
        // 🔄 FALLBACK: Login via localStorage
        console.log("📦 Auto-login via localStorage...");
        loginFromLocalStorage(user, pass);
      }
    } catch (err) {
      console.error("❌ Backend auto-login failed, using localStorage:", err);
      loginFromLocalStorage(user, pass);
    }
  };

  // ✅ Login from localStorage (Fallback)
  const loginFromLocalStorage = (user, pass) => {
    const users = JSON.parse(localStorage.getItem("crm_users") || "[]");
    const foundUser = users.find(u => u.username === user && u.password === pass);
    
    if (foundUser) {
      localStorage.setItem("crm_user", foundUser.username);
      localStorage.setItem("role", foundUser.role || "Employee");
      window.location.href = "/dashboard";
    } else {
      setError("Auto-login failed. Please login manually.");
    }
  };

  // ✅ Handle Login - Backend First
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");

    if (!username || !password) {
      setError("Please fill in all fields");
      return;
    }

    setIsLoading(true);

    try {
      // 🔥 1st PRIORITY: Login via backend
      console.log("📡 Logging in via backend...");
      const response = await fetch(`${API_URL}/token`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          username: username,
          password: password
        })
      });

      if (response.ok) {
        const data = await response.json();
        console.log("✅ Login successful:", data);
        localStorage.setItem("crm_user", username);
        localStorage.setItem("role", data.role || "Employee");
        localStorage.setItem("token", data.access_token);
        setSuccessMessage("✅ Login successful!");
        setTimeout(() => {
          window.location.href = "/dashboard";
        }, 500);
      } else {
        const errorData = await response.json();
        console.error("❌ Backend login error:", errorData);
        
        // 🔄 FALLBACK: Login via localStorage
        console.log("📦 Trying localStorage login...");
        const users = JSON.parse(localStorage.getItem("crm_users") || "[]");
        const foundUser = users.find(u => u.username === username && u.password === password);
        
        if (foundUser) {
          localStorage.setItem("crm_user", foundUser.username);
          localStorage.setItem("role", foundUser.role || "Employee");
          setSuccessMessage("✅ Login successful (Offline Mode)!");
          setTimeout(() => {
            window.location.href = "/dashboard";
          }, 500);
        } else {
          setError("Invalid username or password!");
        }
      }
    } catch (err) {
      console.error("❌ Backend not reachable:", err);
      
      // 🔄 FALLBACK: Login via localStorage
      console.log("📦 Using localStorage login...");
      const users = JSON.parse(localStorage.getItem("crm_users") || "[]");
      const foundUser = users.find(u => u.username === username && u.password === password);
      
      if (foundUser) {
        localStorage.setItem("crm_user", foundUser.username);
        localStorage.setItem("role", foundUser.role || "Employee");
        setSuccessMessage("✅ Login successful (Offline Mode)!");
        setTimeout(() => {
          window.location.href = "/dashboard";
        }, 500);
      } else {
        setError("Backend not reachable. Please check your connection.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Theme colors
  const currentBg = isDarkMode ? "linear-gradient(135deg, #0b0f19 0%, #1a1a2e 50%, #16213e 100%)" : "linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)";
  const currentCardBg = isDarkMode ? "rgba(30, 41, 59, 0.85)" : "rgba(255, 255, 255, 0.85)";
  const currentTextColor = isDarkMode ? "#ffffff" : "#0f172a";
  const currentSubTextColor = isDarkMode ? "#94a3b8" : "#475569";
  const borderLine = isDarkMode ? "1px solid rgba(255,255,255,0.1)" : "1px solid rgba(255,255,255,0.2)";
  const inputBg = isDarkMode ? "rgba(15, 23, 42, 0.8)" : "rgba(255, 255, 255, 0.9)";

  return (
    <div style={styles.loginWrapper}>
      {/* Background Animation */}
      <div style={styles.backgroundContainer}>
        <div style={{ ...styles.gradientBg, background: currentBg }}></div>
        <div style={styles.floatingShapes}>
          <div style={{ ...styles.shape, ...styles.shape1 }}></div>
          <div style={{ ...styles.shape, ...styles.shape2 }}></div>
          <div style={{ ...styles.shape, ...styles.shape3 }}></div>
          <div style={{ ...styles.shape, ...styles.shape4 }}></div>
          <div style={{ ...styles.shape, ...styles.shape5 }}></div>
        </div>
      </div>

      {/* Dark Mode Toggle */}
      <button onClick={toggleDarkMode} style={styles.themeToggle}>
        {isDarkMode ? "☀️" : "🌙"}
      </button>

      {/* Main Login Card */}
      <div style={{ ...styles.loginCard, backgroundColor: currentCardBg, backdropFilter: "blur(20px)", border: borderLine }}>
        <div style={styles.cardHeader}>
          <div style={styles.logoContainer}>
            <span style={styles.logoIcon}>🏢</span>
            <h1 style={{ ...styles.logoText, color: currentTextColor }}>CRM 360</h1>
          </div>
          <p style={{ ...styles.subtitle, color: currentSubTextColor }}>
            {isRegistering ? "Create New Account" : "Enterprise Resource Management Portal"}
          </p>
        </div>

        <form onSubmit={isRegistering ? handleRegister : handleLogin} style={styles.form}>
          {/* Error Message */}
          {error && (
            <div style={styles.errorMessage}>
              <span>⚠️</span> {error}
            </div>
          )}

          {/* Success Message */}
          {successMessage && (
            <div style={{ ...styles.successMessage, backgroundColor: "#dcfce7", color: "#15803d", padding: "12px 16px", borderRadius: "12px", fontSize: "14px", display: "flex", alignItems: "center", gap: "8px", border: "1px solid #86efac" }}>
              <span>✅</span> {successMessage}
            </div>
          )}

          {/* Username Field */}
          <div style={styles.inputGroup}>
            <label style={{ ...styles.label, color: currentTextColor }}>
              <span>👤</span> Username / Employee Name
            </label>
            <div style={styles.inputWrapper}>
              <input
                type="text"
                placeholder={isRegistering ? "Choose a username" : "Enter your username"}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                style={{ 
                  ...styles.input, 
                  backgroundColor: inputBg,
                  color: currentTextColor,
                  border: error && !username ? "2px solid #ef4444" : "2px solid rgba(0,0,0,0.1)"
                }}
              />
            </div>
          </div>

          {/* Password Field */}
          <div style={styles.inputGroup}>
            <label style={{ ...styles.label, color: currentTextColor }}>
              <span>🔒</span> Security Password
            </label>
            <div style={styles.inputWrapper}>
              <input
                type={showPassword ? "text" : "password"}
                placeholder={isRegistering ? "Choose a password" : "Enter your password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ 
                  ...styles.input, 
                  backgroundColor: inputBg,
                  color: currentTextColor,
                  border: error && !password ? "2px solid #ef4444" : "2px solid rgba(0,0,0,0.1)"
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={styles.passwordToggle}
              >
                {showPassword ? "👁️" : "👁️‍🗨️"}
              </button>
            </div>
          </div>

          {/* Confirm Password (Registration Only) */}
          {isRegistering && (
            <div style={styles.inputGroup}>
              <label style={{ ...styles.label, color: currentTextColor }}>
                <span>✅</span> Confirm Password
              </label>
              <div style={styles.inputWrapper}>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  style={{ 
                    ...styles.input, 
                    backgroundColor: inputBg,
                    color: currentTextColor,
                    border: error && confirmPassword !== password ? "2px solid #ef4444" : "2px solid rgba(0,0,0,0.1)"
                  }}
                />
              </div>
            </div>
          )}

          {/* Login/Register Button */}
          <button
            type="submit"
            style={{
              ...styles.loginButton,
              opacity: isLoading ? 0.7 : 1,
              cursor: isLoading ? "not-allowed" : "pointer"
            }}
            disabled={isLoading}
          >
            {isLoading ? (
              <span style={styles.loadingSpinner}>
                <span style={styles.spinner}></span> Processing...
              </span>
            ) : (
              isRegistering ? "🔐 Create Account" : "🔐 Secure Login"
            )}
          </button>

          {/* Toggle between Login and Register */}
          <div style={styles.createAccount}>
            <span style={{ color: currentSubTextColor }}>
              {isRegistering ? "Already have an account?" : "New Employee?"}
            </span>
            <button
              type="button"
              onClick={() => {
                setIsRegistering(!isRegistering);
                setError("");
                setSuccessMessage("");
                setUsername("");
                setPassword("");
                setConfirmPassword("");
              }}
              style={styles.createAccountLink}
            >
              {isRegistering ? " Login" : " Create Account"}
            </button>
          </div>
        </form>

        {/* Footer */}
        <div style={styles.footer}>
          <p style={{ color: currentSubTextColor, fontSize: "12px", opacity: 0.7 }}>
            © 2026 CRM 360 • Enterprise Edition v3.0
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  loginWrapper: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "100vh",
    position: "relative",
    overflow: "hidden",
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
  },

  backgroundContainer: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 0
  },

  gradientBg: {
    width: "100%",
    height: "100%",
    backgroundSize: "400% 400%",
    animation: "gradientAnimation 15s ease infinite"
  },

  floatingShapes: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    overflow: "hidden"
  },

  shape: {
    position: "absolute",
    borderRadius: "50%",
    opacity: 0.3,
    animation: "floatAnimation 20s ease-in-out infinite"
  },

  shape1: {
    width: "200px",
    height: "200px",
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    top: "-50px",
    right: "-50px",
    animationDelay: "0s"
  },

  shape2: {
    width: "150px",
    height: "150px",
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    bottom: "50px",
    left: "-30px",
    animationDelay: "5s"
  },

  shape3: {
    width: "100px",
    height: "100px",
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    top: "40%",
    right: "10%",
    animationDelay: "10s"
  },

  shape4: {
    width: "250px",
    height: "250px",
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    bottom: "-100px",
    right: "20%",
    animationDelay: "15s"
  },

  shape5: {
    width: "80px",
    height: "80px",
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    top: "20%",
    left: "5%",
    animationDelay: "7s"
  },

  themeToggle: {
    position: "fixed",
    top: "20px",
    right: "20px",
    zIndex: 100,
    background: "rgba(255, 255, 255, 0.2)",
    backdropFilter: "blur(10px)",
    border: "1px solid rgba(255, 255, 255, 0.3)",
    borderRadius: "50%",
    width: "44px",
    height: "44px",
    fontSize: "20px",
    cursor: "pointer",
    transition: "all 0.3s ease",
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },

  loginCard: {
    position: "relative",
    zIndex: 1,
    width: "420px",
    maxWidth: "92%",
    padding: "40px",
    borderRadius: "24px",
    boxShadow: "0 20px 60px rgba(0, 0, 0, 0.3)",
    backdropFilter: "blur(20px)",
    transition: "all 0.5s ease"
  },

  cardHeader: {
    textAlign: "center",
    marginBottom: "35px"
  },

  logoContainer: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "12px",
    marginBottom: "8px"
  },

  logoIcon: {
    fontSize: "32px"
  },

  logoText: {
    fontSize: "28px",
    fontWeight: "700",
    margin: 0,
    background: "linear-gradient(135deg, #667eea, #764ba2)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent"
  },

  subtitle: {
    fontSize: "14px",
    margin: "8px 0 0 0",
    opacity: 0.8,
    letterSpacing: "0.5px"
  },

  form: {
    display: "flex",
    flexDirection: "column",
    gap: "20px"
  },

  errorMessage: {
    backgroundColor: "rgba(239, 68, 68, 0.15)",
    color: "#ef4444",
    padding: "12px 16px",
    borderRadius: "12px",
    fontSize: "14px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    border: "1px solid rgba(239, 68, 68, 0.3)"
  },

  successMessage: {
    padding: "12px 16px",
    borderRadius: "12px",
    fontSize: "14px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    border: "1px solid #86efac"
  },

  inputGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "8px"
  },

  label: {
    fontSize: "14px",
    fontWeight: "600",
    display: "flex",
    alignItems: "center",
    gap: "8px"
  },

  inputWrapper: {
    position: "relative"
  },

  input: {
    width: "100%",
    padding: "14px 16px",
    paddingRight: "48px",
    borderRadius: "12px",
    border: "2px solid rgba(0,0,0,0.1)",
    fontSize: "15px",
    transition: "all 0.3s ease",
    outline: "none",
    boxSizing: "border-box"
  },

  passwordToggle: {
    position: "absolute",
    right: "14px",
    top: "50%",
    transform: "translateY(-50%)",
    background: "none",
    border: "none",
    fontSize: "18px",
    cursor: "pointer",
    padding: "4px"
  },

  loginButton: {
    padding: "16px",
    borderRadius: "12px",
    border: "none",
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    color: "white",
    fontSize: "16px",
    fontWeight: "700",
    transition: "all 0.3s ease",
    boxShadow: "0 4px 15px rgba(102, 126, 234, 0.4)",
    marginTop: "10px"
  },

  loadingSpinner: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px"
  },

  spinner: {
    width: "20px",
    height: "20px",
    border: "3px solid rgba(255, 255, 255, 0.3)",
    borderTop: "3px solid white",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
    display: "inline-block"
  },

  createAccount: {
    textAlign: "center",
    fontSize: "14px",
    marginTop: "10px"
  },

  createAccountLink: {
    color: "#667eea",
    textDecoration: "none",
    fontWeight: "600",
    cursor: "pointer",
    background: "none",
    border: "none",
    fontSize: "14px",
    transition: "color 0.2s"
  },

  footer: {
    marginTop: "30px",
    textAlign: "center"
  }
};

// CSS Animations
const styleSheet = document.createElement("style");
styleSheet.textContent = `
  @keyframes gradientAnimation {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }

  @keyframes floatAnimation {
    0%, 100% { transform: translateY(0px) rotate(0deg); }
    33% { transform: translateY(-20px) rotate(5deg); }
    66% { transform: translateY(15px) rotate(-5deg); }
  }

  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }

  @keyframes fadeInUp {
    from { opacity: 0; transform: translateY(30px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .login-card {
    animation: fadeInUp 0.8s ease;
  }

  .login-button:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(102, 126, 234, 0.5);
  }

  .login-button:active {
    transform: translateY(0px);
  }

  .input:focus {
    border-color: #667eea;
    box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.15);
  }

  .input:hover {
    border-color: #667eea;
  }

  .create-account-link:hover {
    color: #764ba2;
    text-decoration: underline;
  }

  .theme-toggle:hover {
    transform: scale(1.1);
    background: rgba(255, 255, 255, 0.3);
  }
`;
document.head.appendChild(styleSheet);

export default Login;