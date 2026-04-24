import { useEffect, useState } from "react";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";
import "./App.css";

const API_URL = "http://localhost:5050/api";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user")) || null);
  const [email, setEmail] = useState("ava@company.com");
  const [password, setPassword] = useState("password123");
  const [profile, setProfile] = useState(null);
  const [users, setUsers] = useState([]);
  const [aiBio, setAiBio] = useState("");
  const [loadingBio, setLoadingBio] = useState(false);
  const [error, setError] = useState("");

  const authHeader = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  const login = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await axios.post(`${API_URL}/auth/login`, {
        email,
        password,
      });

      setToken(res.data.token);
      setUser(res.data.user);

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
    } catch (err) {
      setError("Login failed. Check your email and password.");
    }
  };

  const logout = () => {
    setToken("");
    setUser(null);
    setProfile(null);
    setUsers([]);
    setAiBio("");
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  };

  const loadProfile = async () => {
    try {
      const res = await axios.get(`${API_URL}/profile/me`, authHeader);
      setProfile(res.data);
    } catch (err) {
      console.error(err);
      setError("Could not load profile.");
    }
  };

  const loadUsers = async () => {
    try {
      const res = await axios.get(`${API_URL}/users`);
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const generateBio = async () => {
    if (!profile) return;

    try {
      setLoadingBio(true);
      setAiBio("");

      const res = await axios.post(`${API_URL}/ai/generate-bio`, {
        first_name: profile.first_name,
        last_name: profile.last_name,
        role: profile.role,
        department: profile.department,
        skills: profile.skills,
      });

      setAiBio(res.data.bio);
    } catch (err) {
      setAiBio("Could not generate bio right now.");
    } finally {
      setLoadingBio(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadProfile();
      loadUsers();
    }
  }, [token]);

  if (!token) {
    return (
      <div className="login-page">
        <div className="login-card shadow">
          <h1 className="login-title">HR Profile System</h1>
          <p className="text-muted">
            Sign in to view and manage employee profile information.
          </p>

          {error && <div className="alert alert-danger">{error}</div>}

          <form onSubmit={login}>
            <div className="mb-3">
              <label className="form-label">Email</label>
              <input
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ava@company.com"
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Password</label>
              <input
                className="form-control"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="password123"
              />
            </div>

            <button className="btn btn-primary w-100" type="submit">
              Log In
            </button>
          </form>

          <p className="small text-muted mt-3 mb-0">
            Demo login: ava@company.com / password123
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="app-page">
      <nav className="navbar navbar-expand-lg navbar-dark bg-primary px-4">
        <span className="navbar-brand fw-bold">HR Profile Management</span>

        <div className="ms-auto d-flex align-items-center gap-3">
          <span className="text-white">
            {user?.email} ({user?.role})
          </span>
          <button className="btn btn-light btn-sm" onClick={logout}>
            Log Out
          </button>
        </div>
      </nav>

      <main className="container py-4">
        <div className="hero-box mb-4">
          <h1>Welcome to your HR dashboard</h1>
          <p>
            View your profile, manage public information, and use AI to create a
            professional bio.
          </p>
        </div>

        <div className="row g-4">
          <div className="col-md-4">
            <div className="card custom-card">
              <div className="card-body">
                <h3 className="h5 mb-3">Employees</h3>

                <div className="list-group">
                  {users.map((u) => (
                    <div key={u.id} className="list-group-item">
                      <strong>{u.first_name} {u.last_name}</strong>
                      <br />
                      <span className="text-muted">{u.role} · {u.department}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="col-md-8">
            <div className="card custom-card">
              <div className="card-body">
                <h3 className="h5 mb-3">My Profile Page</h3>

                {profile ? (
                  <>
                    <div className="profile-header">
                      <div className="avatar">
                        {profile.first_name?.[0]}
                        {profile.last_name?.[0]}
                      </div>

                      <div>
                        <h2 className="h4 mb-1">
                          {profile.first_name} {profile.last_name}
                        </h2>
                        <p className="text-muted mb-0">
                          {profile.role} · {profile.department}
                        </p>
                      </div>
                    </div>

                    <hr />

                    <div className="row">
                      <div className="col-md-6">
                        <p><strong>Email:</strong> {profile.email}</p>
                        <p><strong>Phone:</strong> {profile.phone || "Not provided"}</p>
                        <p><strong>Skills:</strong> {profile.skills}</p>
                      </div>

                      <div className="col-md-6">
                        <p><strong>Bio:</strong> {profile.bio}</p>
                        <p>
                          <strong>Emergency Contact:</strong>{" "}
                          {profile.emergency_contact_name || "Not provided"}
                        </p>
                      </div>
                    </div>

                    <button
                      className="btn btn-primary mt-3"
                      onClick={generateBio}
                      disabled={loadingBio}
                    >
                      {loadingBio ? "Generating..." : "Generate AI Bio"}
                    </button>

                    {aiBio && (
                      <div className="alert alert-info mt-3">
                        <strong>AI Suggested Bio:</strong>
                        <p className="mb-0 mt-2">{aiBio}</p>
                      </div>
                    )}
                  </>
                ) : (
                  <p>Loading profile...</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* {(user?.role === "manager" || user?.role === "admin") && (
          <div className="card custom-card mt-4">
            <div className="card-body">
              <h3 className="h5">Manager Review Panel</h3>
              <p className="text-muted mb-0">
                Managers can review employee profile changes here.
              </p>
            </div>
          </div>
        )} */}
        {/* Employee Section */}
{user?.role === "employee" && (
  <div className="card custom-card mt-4">
    <div className="card-body">
      <h3 className="h5">Employee Tools</h3>
      <p>Submit updates to your profile for manager review.</p>
    </div>
  </div>
)}

{/* Manager / HR Section */}
{(user?.role === "manager" || user?.role === "admin") && (
  <div className="card custom-card mt-4">
    <div className="card-body">
      <h3 className="h5">Manager / HR Review Panel</h3>
      <p>Review employee profile change requests.</p>
    </div>
  </div>
)}

{/* Admin Section */}
{user?.role === "admin" && (
  <div className="card custom-card mt-4">
    <div className="card-body">
      <h3 className="h5">Admin Panel</h3>
      <p>Manage users, roles, and system settings.</p>
    </div>
  </div>
)}
      </main>
    </div>
  );
}

export default App;