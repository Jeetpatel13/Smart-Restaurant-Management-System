import { createContext, useEffect, useState } from "react";
import API_URL from "./api";

export const AppContext = createContext();

function AppProvider({ children }) {
  const [menu, setMenu] = useState([]);
  const [menuError, setMenuError] = useState("");
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem("cart");
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  const [order, setOrder] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // get the menu from the backend
  async function loadMenu() {
    try {
      const response = await fetch(API_URL + "/menu");
      const rows = await response.json();
      const result = rows.map((item) => ({
        ...item,
        price: Number(item.price),
      }));
      setMenu(result);
      setMenuError("");

      setCart((oldCart) => {
        const updatedCart = [];
        oldCart.forEach((c) => {
          const item = result.find((m) => m.id === c.id);

          if (item) {
            updatedCart.push({
              ...item,
              quantity: c.quantity,
            });
          }
        });

        return updatedCart;
      });
    } catch (error) {
      setMenuError("Cannot load the menu. Is the server running?");
    }
  }

  async function checkSession() {
    try {
      const response = await fetch(API_URL + "/profile", {
        credentials: "include",
      });
      if (response.ok) {
        const result = await response.json();
        setUser(result.user);
      }
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadMenu();
    checkSession();
  }, []);

  return (
    <AppContext.Provider
      value={{
        menu,
        loadMenu,
        menuError,
        cart,
        setCart,
        order,
        setOrder,
        reservations,
        setReservations,
        user,
        setUser,
        loading,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export default AppProvider;
