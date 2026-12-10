import { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import API_URL from "../api";
import { AppContext } from "../AppProvider";

function Nav() {
  const data = useContext(AppContext);
  const navigate = useNavigate();

  async function logout() {
    try {
      await fetch(API_URL + "/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch (error) {
      console.error(error);
    }
    localStorage.clear();
    data.setUser(null);
    navigate("/");
  }

  return (
    <nav>
      <h2 className="logo">Smart Restaurant</h2>
      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/Menu">Menu</Link>
        <Link to="/Cart">Cart</Link>
        {data.user && <Link to="/Orders">My Orders</Link>}
        <Link to="/Reservation">Reservations</Link>
        <Link to="/Events">Events</Link>
        {data.user && data.user.role === "admin" && (
          <Link to="/Admin">Admin</Link>
        )}
        {data.user ? (
          <>
            <span>Hi, {data.user.name}</span>
            <button onClick={logout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/Signin">Sign In</Link>
            <Link to="/Signup">Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Nav;
