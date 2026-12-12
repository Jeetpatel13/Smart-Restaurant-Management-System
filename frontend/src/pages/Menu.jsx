import { useContext, useState } from "react";
import { AppContext } from "../AppProvider";

function Menu() {
  const data = useContext(AppContext);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [dietary, setDietary] = useState("All");
  const [maxPrice, setMaxPrice] = useState("All");

  const filtered = data.menu.filter(
    (e) =>
      e.name.toLowerCase().includes(search.toLowerCase()) &&
      (category == "All" || e.category == category) &&
      (dietary == "All" || (e.dietary || "").includes(dietary)) &&
      (maxPrice == "All" || e.price <= Number(maxPrice)),
  );

  function addToCart(item) {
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
    <div className="menu_page">
      <h1>Menu</h1>
      <p className="error_message">{data.menuError}</p>
      <input
        placeholder="Search..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <select value={category} onChange={(e) => setCategory(e.target.value)}>
        <option>All</option>
        <option>Starters</option>
        <option>Main</option>
        <option>Desserts</option>
        <option>Drinks</option>
      </select>
      <select
        className="form-select"
        value={dietary}
        onChange={(e) => setDietary(e.target.value)}
      >
        <option value="All">Any diet</option>
        <option>vegetarian</option>
        <option>vegan</option>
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

      <div className="menu-grid">
        {filtered.map((item) => (
          <div key={item.id} className="menu-card">
            <img src={item.image} alt={item.name} />

            <h3>{item.name}</h3>
            <p>
              {item.category} - ${item.price.toFixed(2)}
            </p>
            <p className="menu-detail">{item.description}</p>
            <p className="menu-detail">Ingredients : {item.ingredients}</p>
            {item.available ? (
              <button onClick={() => addToCart(item)}>Add to Cart</button>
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
