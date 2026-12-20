import { useContext, useEffect, useState } from "react";
import { AppContext } from "../AppProvider";

function Menu() {
  const data = useContext(AppContext);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [dietary, setDietary] = useState("All");
  const [maxPrice, setMaxPrice] = useState("All");
  const [toast, setToast] = useState("");

  const filtered = data.menu.filter(
    (e) =>
      e.name.toLowerCase().includes(search.toLowerCase()) &&
      (category == "All" || e.category == category) &&
      (dietary == "All" ||
        (e.dietary || "").toLowerCase().includes(dietary.toLowerCase())) &&
      (maxPrice == "All" || e.price <= Number(maxPrice)),
  );

  // hide the message after 2 seconds
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2000);
    return () => clearTimeout(timer);
  }, [toast]);

  function addToCart(item) {
    setToast(item.name + " added to cart");
    const found = data.cart.find((c) => c.id === item.id);

    if (found) {
      data.setCart(
        data.cart.map((c) =>
          c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c,
        ),
      );
    } else {
      data.setCart([...data.cart, { ...item, quantity: 1 }]);
    }
  }

  return (
    <div className="menu_page container">
      <h1>Menu</h1>
      {data.menuError && <p className="alert alert-danger">{data.menuError}</p>}
      <input
        className="form-control"
        placeholder="Search..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <select
        className="form-select"
        value={dietary}
        onChange={(e) => setDietary(e.target.value)}
      >
        <option value="All">Any diet</option>
        <option>Vegetarian</option>
        <option>Vegan</option>
        <option>Gluten-Free</option>
      </select>
      <select
        className="form-select"
        value={maxPrice}
        onChange={(e) => setMaxPrice(e.target.value)}
      >
        <option value="All">Any price</option>
        <option value="10">$10 or less</option>
        <option value="15">$15 or less</option>
        <option value="20">$20 or less</option>
      </select>

      <div className="chips">
        {["All", "Starters", "Main", "Desserts", "Drinks"].map((c) => (
          <button
            key={c}
            className={category === c ? "chip active" : "chip"}
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
      </div>

      {filtered.length === 0 && <p>No dishes match these filters.</p>}
      {toast && (
        <div className="toast-note" role="status">
          {toast}
        </div>
      )}

      <div className="menu-grid">
        {filtered.map((item) => (
          <div key={item.id} className="menu-card card">
            <img className="card-img-top" src={item.image} alt={item.name} />

            <h3>{item.name}</h3>
            <p className="price">${item.price.toFixed(2)}</p>
            <p className="menu-detail">{item.description}</p>
            <p className="menu-detail">Ingredients : {item.ingredients}</p>
            {item.available ? (
              <button
                className="btn btn-primary"
                onClick={() => addToCart(item)}
              >
                Add to Cart
              </button>
            ) : (
              <p>Not available</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default Menu;
