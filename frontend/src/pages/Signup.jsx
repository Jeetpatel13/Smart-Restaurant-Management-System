import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API_URL from "../api";

function Signup() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(e) {
    e.preventDefault();

    try {
      const response = await fetch(API_URL + "/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const result = await response.json();

      if (!response.ok) {
        setError(result.message);
        return;
      }

      navigate("/Signin");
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
          <h1>Create your account</h1>
          <p className="auth-intro">Save your orders and reservations.</p>
          <label htmlFor="name">Name</label>
          <input
            className="form-control"
            id="name"
            type="text"
            placeholder="Your name"
            autoComplete="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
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
            placeholder="Choose a password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && <p className="alert alert-danger">{error}</p>}
          <button className="btn btn-primary" type="submit">
            Create Account
          </button>
          <p className="auth-switch">
            Already have an account? <Link to="/Signin">Sign in</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default Signup;
