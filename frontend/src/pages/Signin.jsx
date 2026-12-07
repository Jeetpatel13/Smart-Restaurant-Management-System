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
    <div className="page">
      <h1>Sign In</h1>
      <form onSubmit={onSubmit}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <br />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <br />
        <button type="submit">Sign In</button>
      </form>
      <p className="error_message">{error}</p>
      <p>
        No account? <Link to="/Signup">Sign up</Link>
      </p>
    </div>
  );
}

export default Signin;
