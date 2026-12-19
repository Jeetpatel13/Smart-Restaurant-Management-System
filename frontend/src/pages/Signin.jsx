import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API_URL from "../api";
import { AppContext } from "../AppProvider";

function Signin() {
  const data = useContext(AppContext);
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(e) {
    e.preventDefault();

    try {
      const response = await fetch(API_URL + "/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });
      const result = await response.json();

      if (!response.ok) {
        setError(result.message);
        return;
      }

      data.setUser(result.user);
      navigate("/");
    } catch (err) {
      setError("Cannot reach the server");
    }
  }

  return (
    <div className="auth">
      <div className="auth-card">
        <div className="auth-photo">
          <h2>Smart Restaurant</h2>
          <p>Fresh food, made with love.</p>
        </div>

        <form onSubmit={onSubmit}>
          <h1>Welcome back</h1>
          <p className="auth-intro">Sign in to order and book a table.</p>
          <label htmlFor="email">Email</label>
          <input
            className="form-control"
            id="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <label htmlFor="password">Password</label>
          <input
            className="form-control"
            id="password"
            type="password"
            placeholder="Enter your password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && <p className="alert alert-danger">{error}</p>}
          <button className="btn btn-primary" type="submit">
            Sign In
          </button>
          <p className="auth-switch">
            No account? <Link to="/Signup">Sign up</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default Signin;
