import { Link, useNavigate } from "react-router-dom";

export default function NavBar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/auth");
  };

  const user = JSON.parse(localStorage.getItem("user") || "null");

  return (
    <nav className="w-full bg-white/80 backdrop-blur px-6 py-3 flex items-center justify-between shadow">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3">
          <Link to="/dashboard" className="text-xl font-bold text-indigo-600">PropApp</Link>
          {user && (
            <span className="text-sm bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full font-medium">{user.role}</span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4">
        {user ? (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center font-semibold text-lg">
              {user.name ? user.name.charAt(0).toUpperCase() : (user.email||'U').charAt(0).toUpperCase()}
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-4 py-2 rounded-full shadow-md hover:scale-105 transform transition"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8v8" />
              </svg>
              <span className="text-sm font-medium">Logout</span>
            </button>
          </div>
        ) : (
          <button
            onClick={() => navigate('/auth')}
            className="text-sm bg-indigo-500 text-white px-3 py-1 rounded hover:bg-indigo-600"
          >
            Login
          </button>
        )}
      </div>
    </nav>
  );
}
