import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "./toastContext";
import { signupUser } from "../services/api";

function Dropdown({ role, setRole }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const options = ["User", "Admin", "SuperAdmin"];

  useEffect(() => {
    const onDoc = (e) => {
      if (!ref.current) return;
      if (!ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('click', onDoc);
    return () => document.removeEventListener('click', onDoc);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((s) => !s)}
        className="w-full px-4 py-2 border rounded-lg flex items-center justify-between bg-white text-gray-800"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="text-sm">{role}</span>
        <svg className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M10 3a1 1 0 01.707.293l5 5a1 1 0 01-1.414 1.414L10 5.414 5.707 9.707A1 1 0 114.293 8.293l5-5A1 1 0 0110 3z" clipRule="evenodd" />
        </svg>
      </button>

      {open && (
        <ul role="listbox" className="absolute z-20 mt-2 w-full bg-white border rounded shadow-lg py-2">
          {options.map((opt) => (
            <li key={opt} className="px-3">
              <button
                type="button"
                onClick={() => { setRole(opt); setOpen(false); }}
                className={`w-full text-left px-3 py-2 rounded hover:bg-indigo-50 ${role === opt ? 'bg-indigo-100 font-semibold' : ''}`}
              >
                {opt}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function SignupForm() {
  const [role, setRole] = useState("User");
  const ALL_TABS = ['tab1','tab2','tab3','tab4'];
  const [selectedTabs, setSelectedTabs] = useState(() => {
    const initial = {};
    ALL_TABS.forEach(t => { initial[t] = false; });
    return initial;
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const toast = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const formData = {
      name: e.target.fullName.value,
      email: e.target.email.value,
      password: e.target.password.value,
      confirmPassword: e.target.confirmPassword.value,
      role: role,
      tabs: selectedTabs,
    };

    try {
      const token = localStorage.getItem('token');
      const data = await signupUser(formData, token);
      console.log("Signup success:", data);
      // If there is a current token (SuperAdmin creating users), don't overwrite session
      if (!token) {
        if (data.token) localStorage.setItem("token", data.token);
        if (data.user) localStorage.setItem("user", JSON.stringify(data.user));
        toast.success("Account created — logged in.");
        navigate("/dashboard");
      } else {
        toast.success("User created successfully");
        e.target.reset();
        setRole('User');
      }
    } catch (err) {
      const message = err.response?.data?.message || "Signup failed";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const toggleTab = (tab) => {
    setSelectedTabs(prev => ({ ...prev, [tab]: !prev[tab] }));
  };

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <input
        type="text"
        name="fullName"
        placeholder="Full Name"
        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-400 outline-none"
        required
      />
      <input
        type="email"
        name="email"
        placeholder="Email"
        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-400 outline-none"
        required
      />
      <input
        type="password"
        name="password"
        placeholder="Password"
        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-400 outline-none"
        required
      />
      <input
        type="password"
        name="confirmPassword"
        placeholder="Confirm Password"
        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-400 outline-none"
        required
      />

      
      {/* Custom dropdown to match theme */}
      <Dropdown role={role} setRole={setRole} />

      {/* Per-user tab permissions (SuperAdmin only can change when creating) */}
      <div className="mt-2 p-3 border rounded bg-gray-50">
        <div className="text-sm font-medium mb-2">Tab Visibility</div>
        <div className="grid grid-cols-2 gap-2">
          {ALL_TABS.map(t => (
            <label key={t} className="flex items-center gap-2">
              <input type="checkbox" checked={!!selectedTabs[t]} onChange={() => toggleTab(t)} />
              <span className="text-sm">{t}</span>
            </label>
          ))}
        </div>
      </div>

      {error && <p className="text-red-500">{error}</p>}

      <button
        type="submit"
        className="w-full py-2 text-white font-semibold bg-indigo-500 rounded-lg shadow-md hover:bg-indigo-600 transition duration-300"
        disabled={loading}
      >
        {loading ? "Creating..." : "Create Account"}
      </button>
    </form>
  );
}