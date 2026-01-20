import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "./toastContext";
import { loginUser } from "../services/api"; // our axios helper

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const toast = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const data = await loginUser({ email, password });

      // Save token + user info
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      console.log("Login success:", data);
      toast.success("Logged in successfully");

      // Redirect using react-router
      navigate("/dashboard");
    } catch (err) {
      const message = err.response?.data?.message || "Login failed";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };


  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-400 outline-none"
        required
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-400 outline-none"
        required
      />

      {error && <p className="text-red-500">{error}</p>}

      <button
        type="submit"
        className={`w-full py-2 text-white font-semibold rounded-full shadow-lg transition transform duration-200 flex items-center justify-center ${
          loading
            ? 'bg-gradient-to-r from-indigo-400 to-purple-400 cursor-not-allowed opacity-80'
            : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:scale-[1.02]'
        }`}
        disabled={loading}
      >
        {loading ? (
          <>
            <span className="inline-block w-4 h-4 mr-2 border-2 border-white/40 border-t-white rounded-full animate-spin" />
            <span>Logging in...</span>
          </>
        ) : (
          <span className="px-3">Login</span>
        )}
      </button>
    </form>
  );
}