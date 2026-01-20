import NavBar from "../components/navBar";
import Sidebar from "../components/sidebar";
import { useState, useEffect } from "react";
// settings role-based visibility removed; rely on per-user tabs only
import SettingsPanel from "../components/settingsPanel";
import SuperadminPanel from "../components/superadminPanel";

export default function Dashboard() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const [selected, setSelected] = useState("tab1");

  useEffect(() => {
    // Subscribe only to per-user tab updates; global role-based settings removed.
    const es = new EventSource((import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/settings/stream');
    const onUserTabs = (e) => {
      try {
        const payload = JSON.parse(e.data);
        const current = JSON.parse(localStorage.getItem('user')||'null')||{};
        if (payload?.userId && current?.id && String(payload.userId) === String(current.id)) {
          current.tabs = payload.tabs || {};
          localStorage.setItem('user', JSON.stringify(current));
          window.dispatchEvent(new CustomEvent('userTabsChanged', { detail: payload }));
        }
      } catch (err) {
        console.error('Invalid userTabs SSE payload', err);
      }
    };

    es.addEventListener('userTabsUpdated', onUserTabs);
    es.onerror = () => { es.close(); };
    return () => es.close();
  }, []);

  const content = {
    tab1: "This is content for Tab 1.",
    tab2: "This is content for Tab 2.",
    tab3: "This is content for Tab 3.",
    tab4: "This is content for Tab 4.",
    user_mgmt: "User Management",
  };

  return (
    <div className="min-h-screen bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white">
      <NavBar />

      <div className="flex">
        <Sidebar selected={selected} onSelect={setSelected} />

        <main className="flex-1 p-8">
          <div className="w-full max-w-5xl bg-white rounded-xl shadow p-8 text-gray-800">
            <h1 className="text-2xl font-bold mb-2">Welcome{user ? `, ${user.name || user.email}` : ""}!</h1>
            <p className="text-gray-600 mb-6">{content[selected]}</p>

              <div className="mt-6">
                {selected === 'user_mgmt' ? (
                  <div className="space-y-6">
                    <div className="p-4 border rounded bg-white">
                      <h2 className="text-lg font-semibold mb-3">User Management</h2>
                      <SuperadminPanel />
                    </div>
                  </div>
                ) : selected === 'tab5' ? (
                  <div className="p-4 border rounded bg-white">
                    <h2 className="text-lg font-semibold mb-3">Settings</h2>
                    <SettingsPanel />
                  </div>
                ) : (
                  <div className="p-4 border rounded">More placeholder content for {selected}</div>
                )}
              </div>
          </div>
        </main>
      </div>
    </div>
  );
}
