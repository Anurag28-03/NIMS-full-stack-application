import React, { useEffect, useState } from "react";

const tabs = [
  { id: "tab1", label: "Tab 1", icon: "📊" },
  { id: "tab2", label: "Tab 2", icon: "👤" },
  { id: "tab3", label: "Tab 3", icon: "✉️" },
  { id: "tab4", label: "Tab 4", icon: "📁" },
  { id: "tab5", label: "Settings", icon: "⚙️" },
  { id: "user_mgmt", label: "User Mgmt", icon: "👥" },
];

export default function Sidebar({ selected, onSelect }) {
  const [storedUser, setStoredUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null') || {});

  useEffect(() => {
    const handler = () => setStoredUser(JSON.parse(localStorage.getItem('user') || 'null') || {});
    window.addEventListener('userTabsChanged', handler);
    window.addEventListener('storage', handler);
    return () => {
      window.removeEventListener('userTabsChanged', handler);
      window.removeEventListener('storage', handler);
    };
  }, []);

  return (
    <aside className="group h-screen bg-white/10 backdrop-blur text-white flex flex-col items-start w-16 hover:w-56 transition-all duration-300 overflow-hidden">
      <div className="w-full flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 rounded flex items-center justify-center text-white font-bold">P</div>
          <span className="ml-2 font-semibold text-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200">PropApp</span>
        </div>
      </div>

      <nav className="mt-4 w-full">
        {tabs.map((t) => {
          let userRole = storedUser.role;
          if (!userRole) {
            const token = localStorage.getItem('token');
            try {
              if (token) {
                const payload = JSON.parse(atob(token.split('.')[1]));
                userRole = payload?.role;
              }
            } catch (e) {
              // ignore
            }
          }

          const isSuper = typeof userRole === 'string' && userRole.toLowerCase() === 'superadmin';

          // user_mgmt only visible to SuperAdmin
          if (t.id === 'user_mgmt' && !isSuper) return null;
          // Settings/tab5 visible only to SuperAdmin
          if (t.id === 'tab5' && !isSuper) return null;

          if (!isSuper) {
            const storedTabs = storedUser.tabs || {};
            if (!storedTabs || Object.keys(storedTabs).length === 0) return null;
            if (storedTabs[t.id] !== true) return null;
          }

          const active = selected === t.id;
          return (
            <button
              key={t.id}
              onClick={() => onSelect(t.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-white/20 transition-colors duration-150 ${
                active ? "bg-white/20" : ""
              }`}
            >
              <span className="text-xl">{t.icon}</span>
              <span className="truncate opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                {t.label}
              </span>
            </button>
          );
        })}
      </nav>

      <div className="mt-auto w-full px-4 py-4">
        <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-sm text-gray-200">
          © {new Date().getFullYear()} PropApp
        </div>
      </div>
    </aside>
  );
}
