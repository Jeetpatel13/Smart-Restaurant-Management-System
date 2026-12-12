import { useContext, useEffect, useState } from "react";
import API_URL from "../api";
import { AppContext } from "../AppProvider";

function Admin() {
  const data = useContext(AppContext);

  const [name, setName] = useState("");
  const [category, setCategory] = useState("Starters");
  const [price, setPrice] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [orders, setOrders] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [events, setEvents] = useState([]);
  const [details, setDetails] = useState({});
  const [error, setError] = useState("");

  const [description, setDescription] = useState("");
  const [ingredients, setIngredients] = useState("");
  const [image, setImage] = useState("");
  const [dietary, setDietary] = useState("");

  async function loadList(path, setter) {
    try {
      const response = await fetch(API_URL + path, { credentials: "include" });
      const result = await response.json();

      if (response.ok) {
        setter(result);
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError("Cannot reach the server");
    }
  }

  useEffect(() => {
    loadList("/order", setOrders);
    loadList("/reservation", setReservations);
    loadList("/event", setEvents);
  }, []);

  // send a POST, PUT or DELETE request
  async function send(method, path, body) {
    try {
      const response = await fetch(API_URL + path, {
        method: method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: body ? JSON.stringify(body) : undefined,
      });
      const result = await response.json();

      if (!response.ok) {
        setError(result.message);
        return false;
      }
      setError("");
      return true;
    } catch (err) {
      setError("Cannot reach the server");
      return false;
    }
  }

  function clearForm() {
    setName("");
    setCategory("Starters");
    setPrice("");
    setEditingId(null);
    setDescription("");
    setIngredients("");
    setImage("");
    setDietary("");
  }

  function startEdit(m) {
    setEditingId(m.id);
    setName(m.name);
    setCategory(m.category);
    setPrice(String(m.price));
    setDescription(m.description || "");
    setIngredients(m.ingredients || "");
    setImage(m.image || "");
    setDietary(m.dietary || "");
  }

  async function onSubmit(e) {
    e.preventDefault();
    const item = {
      name: name,
      category: category,
      price: Number(price),
      description: description,
      ingredients: ingredients,
      image: image,
      dietary: dietary,
    };
    let worked;

    if (editingId) {
      const old = data.menu.find((m) => m.id === editingId);
      worked = await send("PUT", "/menu/" + editingId, { ...old, ...item });
    } else {
      worked = await send("POST", "/menu", item);
    }

    if (worked) {
      clearForm();
      data.loadMenu();
    }
  }

  async function removeItem(id) {
    if (await send("DELETE", "/menu/" + id)) {
      data.loadMenu();
    }
  }

  async function toggleAvailable(m) {
    const ok = await send("PUT", "/menu/" + m.id, {
      ...m,
      available: m.available ? 0 : 1,
    });
    if (ok) {
      data.loadMenu();
    }
  }

  async function changeStatus(path, status, path2, setter) {
    if (await send("PUT", path + "/status", { status: status })) {
      loadList(path2, setter);
    }
  }

  async function toggleItems(id) {
    if (details[id]) {
      setDetails({});
      return;
    }

    try {
      const response = await fetch(API_URL + "/order/" + id, {
        credentials: "include",
      });
      const result = await response.json();

      if (!response.ok) {
        setError(result.message);
        return;
      }
      setDetails({ ...details, [id]: result.items });
    } catch (err) {
      setError("Cannot reach the server");
    }
  }

  return (
    <div className="admin-page">
      <h1>Admin</h1>
      <p className="error_message">{error}</p>

      <div className="admin">
        <div className="column">
          <h2>Menu</h2>
          <form onSubmit={onSubmit}>
            <input
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <br />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option>Starters</option>
              <option>Main</option>
              <option>Desserts</option>
              <option>Drinks</option>
            </select>
            <br />
            <input
              type="number"
              value={price}
              placeholder="Price"
              onChange={(e) => setPrice(e.target.value)}
            />
            <br />
            <textarea
              placeholder="Description (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <br />
            <textarea
              placeholder="Ingrediants (optional)"
              value={ingredients}
              onChange={(e) => setIngredients(e.target.value)}
            />
            <br />
            <input
              placeholder="Dietary, e.g. Vegetarian, Gluten-Free"
              value={dietary}
              onChange={(e) => setDietary(e.target.value)}
            />
            <br />
            <input
              placeholder="Image Path (optional)"
              value={image}
              onChange={(e) => setImage(e.target.value)}
            />
            <button type="submit">
              {editingId ? "Save Changes" : "Add Item"}
            </button>
            {editingId && (
              <button type="button" onClick={clearForm}>
                Cancel
              </button>
            )}
          </form>

          {data.menu.map((m) => (
            <div key={m.id} className="menu-card">
              {m.image && <img src={m.image} alt={m.name} />}
              <div className="menu-info">
                <p>
                  {m.name} - ${m.price.toFixed(2)} - {m.category}
                </p>
                <p>{m.available ? "Available" : "Not available"}</p>
                <p>{m.description}</p>
                <button onClick={() => startEdit(m)}>Edit</button>
                <button onClick={() => toggleAvailable(m)}>
                  {m.available ? "Mark unavailable" : "Mark available"}
                </button>
                <button onClick={() => removeItem(m.id)}>Remove</button>
              </div>
            </div>
          ))}
        </div>

        <div className="column">
          <h2>Orders</h2>
          {orders.map((o) => (
            <div key={o.id} className="menu-card">
              <div className="menu-info">
                <p>
                  Order #{o.id} - {o.customer}
                </p>
                <p>
                  {o.type} - {o.total_items} items - $
                  {Number(o.total).toFixed(2)}
                </p>
                <select
                  value={o.status}
                  onChange={(e) =>
                    changeStatus(
                      "/order/" + o.id,
                      e.target.value,
                      "/order",
                      setOrders,
                    )
                  }
                >
                  <option>Preparing</option>
                  <option>Ready</option>
                  <option>Delivered</option>
                </select>
                <br />
                <button onClick={() => toggleItems(o.id)}>
                  {details[o.id] ? "Hide items" : "Show items"}
                </button>
                {details[o.id] &&
                  details[o.id].map((item) => (
                    <p>
                      {item.name} x {item.quantity}
                    </p>
                  ))}
              </div>
            </div>
          ))}
        </div>

        <div className="column">
          <h2>Reservations</h2>
          {reservations.map((r) => (
            <div key={r.id} className="menu-card">
              <div className="menu-info">
                <p>
                  {r.customer} - {r.reservation_date.slice(0, 10)} at{" "}
                  {r.reservation_time.slice(0, 5)}
                </p>
                <p>
                  {r.guests} guests - {r.type} - Table #{r.table_number}
                </p>
                <p>Status : {r.status}</p>
                <button
                  onClick={() =>
                    changeStatus(
                      "/reservation/" + r.id,
                      "Approved",
                      "/reservation",
                      setReservations,
                    )
                  }
                >
                  Approve
                </button>
                <button
                  onClick={() =>
                    changeStatus(
                      "/reservation/" + r.id,
                      "Cancelled",
                      "/reservation",
                      setReservations,
                    )
                  }
                >
                  Cancel
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="column">
          <h2>Events</h2>
          {events.map((ev) => (
            <div key={ev.id} className="menu-card">
              <div className="menu-info">
                <p>
                  {ev.customer} - {ev.event_type}
                </p>
                <p>
                  {ev.event_date.slice(0, 10)} at {ev.event_time.slice(0, 5)} -{" "}
                  {ev.guests} guests
                </p>
                <p>Requirements: {ev.requirements || "None"}</p>
                <p>Status : {ev.status}</p>
                <button
                  onClick={() =>
                    changeStatus(
                      "/event/" + ev.id,
                      "Approved",
                      "/event",
                      setEvents,
                    )
                  }
                >
                  Approve
                </button>
                <button
                  onClick={() =>
                    changeStatus(
                      "/event/" + ev.id,
                      "Cancelled",
                      "/event",
                      setEvents,
                    )
                  }
                >
                  Cancel
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Admin;
