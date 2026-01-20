import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { verifyToken } from "../services/api";

export default function ProtectedRoute({ children }) {
  const token = localStorage.getItem("token");
  const [valid, setValid] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) {
      navigate("/auth");
      return;
    }

    let mounted = true;
    const check = async () => {
      try {
        await verifyToken(token);
        if (mounted) setValid(true);
      } catch (err) {
        if (mounted) {
          setValid(false);
          navigate("/auth");
        }
      }
    };
    check();
    return () => (mounted = false);
  }, [token, navigate]);

  if (valid === null) return null;
  return valid ? children : null;
}
