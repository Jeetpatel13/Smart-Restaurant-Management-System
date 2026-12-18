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
  const [tab, setTab] = useState("Menu");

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
    if (!window.confirm("Remove this dish?")) return;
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

  const revenue = orders.reduce((sum, o) => sum + Number(o.total), 0);
  const waiting = (list) => list.filter((x) => x.status === "Pending").length;
  const tiles = [
    ["Orders", orders.length],
    ["Revenue", "$" + revenue.toFixed(2)],
    ["Pending reservations", waiting(reservations)],
    ["Pending events", waiting(events)],
  ];

  function badge(status) {
    return (
      <span className={"badge rounded-pill status " + status}>{status}</span>
    );
  }

  function decide(path, listPath, setter) {
    return (
      <>
        <button
          className="btn btn-primary btn-sm me-2"
          onClick={() => changeStatus(path, "Approved", listPath, setter)}
        >
          Approve
        </button>
        <button
          className="btn btn-outline-danger btn-sm"
          onClick={() => changeStatus(path, "Cancelled", listPath, setter)}
        >
          Cancel
        </button>
      </>
    );
  }

  function table(headings, rows) {
    return (
      <div className="card table-responsive">
        <table className="table table-hover align-middle mb-0 text-start">
          <thead>
            <tr>
              {headings.map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>{rows}</tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <h1>Dashboard</h1>
      {error && <p className="alert alert-danger">{error}</p>}

      <div className="tiles">
        {tiles.map(([label, value]) => (
          <div key={label} className="card tile">
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>

      <div className="chips">
        {["Menu", "Orders", "Reservations", "Events"].map((t) => (
          <button
            key={t}
            className={tab === t ? "chip active" : "chip"}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "Menu" && (
        <>
          <form
            className="card row g-2 flex-row p-3 mb-4 mx-0"
            onSubmit={onSubmit}
          >
            <h3 className="text-start">
              {editingId ? "Edit dish" : "Add a dish"}
            </h3>
            <div className="col-md-4">
              <input
                className="form-control"
                type="text"
                placeholder="Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="col-md-4">
              <select
                className="form-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option>Starters</option>
                <option>Main</option>
                <option>Desserts</option>
                <option>Drinks</option>
              </select>
            </div>
            <div className="col-md-4">
              <input
                className="form-control"
                type="number"
                placeholder="Price"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </div>
            <div className="col-md-6">
              <input
                className="form-control"
                type="text"
                placeholder="Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <div className="col-md-6">
              <input
                className="form-control"
                type="text"
                placeholder="Ingredients"
                value={ingredients}
                onChange={(e) => setIngredients(e.target.value)}
              />
            </div>
            <div className="col-md-6">
              <input
                className="form-control"
                type="text"
                placeholder="Dietary, e.g. Vegetarian"
                value={dietary}
                onChange={(e) => setDietary(e.target.value)}
              />
            </div>
            <div className="col-md-6">
              <input
                className="form-control"
                type="text"
                placeholder="Image path, e.g. /images/Tiramisu.jpg"
                value={image}
                onChange={(e) => setImage(e.target.value)}
              />
            </div>
            <div className="col-12 text-end">
              {editingId && (
                <button
                  className="btn btn-link"
                  type="button"
                  onClick={clearForm}
                >
                  Cancel
                </button>
              )}
              <button className="btn btn-primary" type="submit">
                {editingId ? "Save changes" : "Add dish"}
              </button>
            </div>
          </form>

          {table(
            ["Dish", "Category", "Price", "Availability", "Actions"],
            data.menu.map((m) => (
              <tr key={m.id}>
                <td>
                  {m.image && <img className="thumb" src={m.image} alt="" />}
                  {m.name}
                </td>
                <td>{m.category}</td>
                <td>${m.price.toFixed(2)}</td>
                <td>
                  <button
                    className={
                      "btn btn-sm " +
                      (m.available
                        ? "btn-outline-success"
                        : "btn-outline-secondary")
                    }
                    title="Click to change"
                    onClick={() => toggleAvailable(m)}
                  >
                    {m.available ? "Available" : "Unavailable"}
                  </button>
                </td>
                <td>
                  <button
                    className="btn btn-outline-primary btn-sm me-2"
                    onClick={() => startEdit(m)}
                  >
                    Edit
                  </button>
                  <button
                    className="btn btn-outline-danger btn-sm"
                    onClick={() => removeItem(m.id)}
                  >
                    Remove
                  </button>
                </td>
              </tr>
            )),
          )}
        </>
      )}

      {tab === "Orders" &&
        table(
          ["Order", "Customer", "Type", "Total", "Status", "Items"],
          orders.map((o) => (
            <tr key={o.id}>
              <td>#{o.id}</td>
              <td>{o.customer}</td>
              <td>{o.type}</td>
              <td>${Number(o.total).toFixed(2)}</td>
              <td>
                <select
                  className="form-select form-select-sm"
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
              </td>
              <td>
                <button
                  className="btn btn-outline-primary btn-sm"
                  onClick={() => toggleItems(o.id)}
                >
                  {details[o.id] ? "Hide" : "Show " + o.total_items}
                </button>
                {details[o.id]?.map((item, i) => (
                  <div key={i}>
                    {item.name} x {item.quantity}
                  </div>
                ))}
              </td>
            </tr>
          )),
        )}

      {tab === "Reservations" &&
        table(
          ["Customer", "When", "Guests", "Table", "Status", "Actions"],
          reservations.map((r) => (
            <tr key={r.id}>
              <td>{r.customer}</td>
              <td>
                {r.reservation_date.slice(0, 10)} at{" "}
                {r.reservation_time.slice(0, 5)}
              </td>
              <td>
                {r.guests} ({r.type})
              </td>
              <td>#{r.table_number}</td>
              <td>{badge(r.status)}</td>
              <td>
                {decide(
                  "/reservation/" + r.id,
                  "/reservation",
                  setReservations,
                )}
              </td>
            </tr>
          )),
        )}

      {tab === "Events" &&
        table(
          [
            "Customer",
            "Event",
            "When",
            "Guests",
            "Requirements",
            "Status",
            "Actions",
          ],
          events.map((ev) => (
            <tr key={ev.id}>
              <td>{ev.customer}</td>
              <td>{ev.event_type}</td>
              <td>
                {ev.event_date.slice(0, 10)} at {ev.event_time.slice(0, 5)}
              </td>
              <td>{ev.guests}</td>
              <td>{ev.requirements || "None"}</td>
              <td>{badge(ev.status)}</td>
              <td>{decide("/event/" + ev.id, "/event", setEvents)}</td>
            </tr>
          )),
        )}
    </div>
  );
}

export default Admin;
