import { BrowserRouter, Route, Routes } from "react-router-dom";
import AppProvider from "./AppProvider";
import ChatBot from "./components/ChatBot";
import Footer from "./components/Footer";
import Nav from "./components/Nav";
import Admin from "./pages/Admin";
import Cart from "./pages/Cart";
import Events from "./pages/Events";
import Home from "./pages/Home";
import Menu from "./pages/Menu";
import Orders from "./pages/Orders";
import Reservation from "./pages/Reservation";
import Signin from "./pages/Signin";
import Signup from "./pages/Signup";
import ProtectedRoute from "./ProtectedRoute";
function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Nav />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/Menu" element={<Menu />} />
          <Route path="/Cart" element={<Cart />} />
          <Route
            path="/Orders"
            element={
              <ProtectedRoute>
                <Orders />
              </ProtectedRoute>
            }
          />
          <Route path="/Signin" element={<Signin />} />
          <Route path="/Signup" element={<Signup />} />
          <Route
            path="/Reservation"
            element={
              <ProtectedRoute>
                <Reservation />
              </ProtectedRoute>
            }
          />
          <Route
            path="/Events"
            element={
              <ProtectedRoute>
                <Events />
              </ProtectedRoute>
            }
          />
          <Route
            path="/Admin"
            element={
              <ProtectedRoute adminOnly={true}>
                <Admin />
              </ProtectedRoute>
            }
          />
        </Routes>
        <Footer />
        <ChatBot />
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
