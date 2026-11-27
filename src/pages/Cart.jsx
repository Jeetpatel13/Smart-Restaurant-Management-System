import { useContext, useState } from "react";
import { AppContext } from "../AppProvider";

function Cart() {
  const data = useContext(AppContext);

  const [deliveryWay, setDeliveryWay] = useState("Pickup");

  let total = 0;
  let totalItems = 0;
  for (let i = 0; i < data.cart.length; i++) {
    total = total + data.cart[i].price * data.cart[i].quantity;
    totalItems = totalItems + data.cart[i].quantity;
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

  function placeOrder() {
    data.setOrder([
      ...data.order,
      {
        id: Date.now(),
        items: data.cart,
        total_items: totalItems,
        deliveryType: deliveryWay,
        total: total,
        status: "Preparing",
      },
    ]);
    data.setCart([]);
  }

  return (
    <div className="page">
      <h1>Cart</h1>

      <div className="menu-grid">
        {data.cart.map((item, index) => (
          <div key={index} className="menu-card">
            <img src={item.image} />
            <p>
              {item.category} - {item.name} - {item.price} x {item.quantity}
            </p>
            <button onClick={() => decrease(item.id)}>-</button>
            <button onClick={() => increase(item.id)}>+</button>
            <button onClick={() => removeItem(index)}>Remove</button>
          </div>
        ))}
      </div>

      <h3>Total : ${total.toFixed(2)}</h3>

      <select
        value={deliveryWay}
        onChange={(e) => setDeliveryWay(e.target.value)}
      >
        <option>Pickup</option>
        <option>Delivery</option>
      </select>

      <button onClick={placeOrder}>Place Order</button>
    </div>
  );
}

export default Cart;
