import { useContext } from "react";
import { Link } from "react-router-dom";
import { AppContext } from "../AppProvider";

function Home() {
  const data = useContext(AppContext);
  const pizza = data.menu.find((item) => item.name === "Margherita Pizza");
  const alfredo = data.menu.find((item) => item.name === "Chicken Alfredo");

  return (
    <div>
      <div className="hero">
        <h1>Fresh food, made with love</h1>
        <p>Join us at Smart Restaurant. Order online or book a table.</p>
        <div>
          <Link to="/Menu" className="btn btn-brass btn-lg">
            View Menu
          </Link>
          <Link to="/Reservation" className="btn btn-outline-light btn-lg">
            Book a Table
          </Link>
        </div>
      </div>

      <div className="page container">
        <h2>Popular Dishes</h2>
        <div className="dish-row">
          {pizza && (
            <div className="dish-card card">
              <img
                className="card-img-top"
                src={pizza.image}
                alt={pizza.name}
              />
              <h3>{pizza.name}</h3>
              <p>${pizza.price.toFixed(2)}</p>
            </div>
          )}

          {alfredo && (
            <div className="dish-card card">
              <img
                className="card-img-top"
                src={alfredo.image}
                alt={alfredo.name}
              />
              <h3>{alfredo.name}</h3>
              <p>${alfredo.price.toFixed(2)}</p>
            </div>
          )}
        </div>
      </div>

      <div className="footer">
        <h3>Visit Us</h3>
        <p>Open daily 09:00 AM - 11:00 PM</p>
        <p>123 Main Street, Calgary, AB | (403) 555-1234</p>
      </div>
    </div>
  );
}

export default Home;
