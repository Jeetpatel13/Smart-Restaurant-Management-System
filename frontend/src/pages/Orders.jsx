import { useEffect, useState } from "react";
import API_URL from "../api";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [details, setDetails] = useState({});
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadOrders() {
      try {
        const response = await fetch(API_URL + "/order/mine", {
          credentials: "include",
        });
        const result = await response.json();

        if (!response.ok) {
          setError(result.message);
          return;
        }
        setOrders(result);
      } catch (err) {
        setError("Cannot reach the server");
      }
    }
    loadOrders();
  }, []);

  // show or hide the dishes of one order
  async function toggleDetails(id) {
    if (details[id]) {
      const copy = { ...details };
      delete copy[id];
      setDetails(copy);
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
    <div className="page container">
      <h1>My Orders</h1>
      {error && <p className="alert alert-danger">{error}</p>}

      {orders.map((o) => (
        <div key={o.id} className="menu-card card">
          <div className="menu-info card-body">
            <h3>Order #{o.id}</h3>
            <p>
              {o.type} - {o.total_items} items - ${Number(o.total).toFixed(2)}
            </p>
            <p className={"badge rounded-pill status " + o.status}>
              {o.status}
            </p>

            <button
              className="btn btn-outline-primary btn-sm"
              onClick={() => toggleDetails(o.id)}
            >
              {details[o.id] ? "Hide items" : "Show items"}
            </button>

            {details[o.id] &&
              details[o.id].map((item) => (
                <p key={item.id}>
                  {item.name} x {item.quantity} - $
                  {(Number(item.price) * item.quantity).toFixed(2)}
                </p>
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default Orders;
