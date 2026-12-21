import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API_URL from "../api";
import { AppContext } from "../AppProvider";

function Cart() {
  const data = useContext(AppContext);
  const navigate = useNavigate();

  const [deliveryWay, setDeliveryWay] = useState("Pickup");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  let total = 0;
  for (let i = 0; i < data.cart.length; i++) {
    total = total + data.cart[i].price * data.cart[i].quantity;
  }

  function increase(id) {
    data.setCart(
      data.cart.map((c) =>
        c.id === id ? { ...c, quantity: c.quantity + 1 } : c,
      ),
    );
  }

  function decrease(id) {
    const found = data.cart.find((c) => c.id === id);

    if (found.quantity === 1) {
      data.setCart(data.cart.filter((c) => c.id !== id));
    } else {
      data.setCart(
        data.cart.map((c) =>
          c.id === id ? { ...c, quantity: c.quantity - 1 } : c,
        ),
      );
    }
  }

  function removeItem(index) {
    data.setCart(data.cart.filter((item, i) => i != index));
  }

  async function placeOrder() {
    setMessage("");
    setError("");

    if (!data.user) {
      navigate("/Signin");
      return;
    }

    if (data.cart.length === 0) {
      setError("Cart is Empty....");
      return;
    }

    try {
      const response = await fetch(API_URL + "/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          type: deliveryWay,
          total: Number(total.toFixed(2)),
          items: data.cart.map((e) => ({
            menu_item_id: e.id,
            quantity: e.quantity,
          })),
        }),
      });
      const result = await response.json();

      if (!response.ok) {
        setError(result.message);
        return;
      }

      data.setCart([]);
      setMessage("Order placed! Your order number is #" + result.id);
    } catch (err) {
      setError("Cannot reach the server");
    }
  }

  return (
    <div className="page container">
      <h1>Cart</h1>

      {data.cart.length === 0 && (
        <p>
          Your cart is empty. <Link to="/Menu">Browse the menu</Link>
        </p>
      )}

      <div>
        {data.cart.map((item, index) => (
          <div key={item.id} className="cart-item card flex-row">
            <img src={item.image} alt={item.name} />
            <p>
              {item.category} - {item.name} - ${item.price.toFixed(2)} x{" "}
              {item.quantity}
            </p>
            <button
              className="btn btn-outline-primary btn-sm"
              onClick={() => decrease(item.id)}
            >
              -
            </button>
            <button
              className="btn btn-outline-primary btn-sm"
              onClick={() => increase(item.id)}
            >
              +
            </button>
            <button
              className="btn btn-outline-danger btn-sm"
              onClick={() => removeItem(index)}
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      <div className="cart-summary">
        <h3>Total : ${total.toFixed(2)}</h3>

        <select
          className="form-select"
          value={deliveryWay}
          onChange={(e) => setDeliveryWay(e.target.value)}
        >
          <option>Pickup</option>
          <option>Delivery</option>
        </select>

        <button className="btn btn-primary" onClick={placeOrder}>
          Place Order
        </button>
      </div>

      <p>
        {message} {message && <Link to="/Orders">View my orders</Link>}
      </p>

      {error && <p className="alert alert-danger">{error}</p>}
    </div>
  );
}

export default Cart;
