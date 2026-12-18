import { useContext, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import API_URL from "../api";
import { AppContext } from "../AppProvider";

function Nav() {
  const data = useContext(AppContext);
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const count = data.cart.reduce((sum, item) => sum + item.quantity, 0);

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
    <nav className="navbar navbar-expand-lg navbar-dark sticky-top">
      <div className="container">
        <span className="navbar-brand logo">Smart Restaurant</span>
        <button
          className="navbar-toggler"
          aria-label="Toggle menu"
          onClick={() => setOpen(!open)}
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        <div
          className={
            open ? "collapse navbar-collapse show" : "collapse navbar-collapse"
          }
          onClick={() => setOpen(false)}
        >
          <div className="navbar-nav ms-auto align-items-lg-center gap-lg-2">
            <NavLink className="nav-link" to="/">
              Home
            </NavLink>
            <NavLink className="nav-link" to="/Menu">
              Menu
            </NavLink>
            <NavLink className="nav-link" to="/Cart">
              Cart {count > 0 && <span className="cart-count">{count}</span>}
            </NavLink>
            {data.user && (
              <NavLink className="nav-link" to="/Orders">
                My Orders
              </NavLink>
            )}
            <NavLink className="nav-link" to="/Reservation">
              Reservations
            </NavLink>
            <NavLink className="nav-link" to="/Events">
              Events
            </NavLink>
            {data.user && data.user.role === "admin" && (
              <NavLink className="nav-link" to="/Admin">
                Admin
              </NavLink>
            )}
            {data.user ? (
              <>
                <span className="navbar-text">Hi, {data.user.name}</span>
                <button
                  className="btn btn-outline-light btn-sm"
                  onClick={logout}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <NavLink className="nav-link" to="/Signin">
                  Sign In
                </NavLink>
                <NavLink className="nav-link" to="/Signup">
                  Sign Up
                </NavLink>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Nav;
