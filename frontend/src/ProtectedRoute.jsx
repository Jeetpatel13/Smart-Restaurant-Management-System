import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AppContext } from "./AppProvider";

function ProtectedRoute(props) {
  const data = useContext(AppContext);

  if (data.loading) {
    return <p>Loading...</p>;
  }
  if (!data.user) {
    return <Navigate to="/Signin" />;
  }
  if (props.adminOnly && data.user.role !== "admin") {
    return <Navigate to="/" />;
  }
  return props.children;
}

export default ProtectedRoute;
