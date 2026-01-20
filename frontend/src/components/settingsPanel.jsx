import { useEffect, useState } from 'react';
import { useToast } from './toastContext';
import { getUsers, updateUserTabs } from '../services/api';

const ALL_TABS = ['tab1','tab2','tab3','tab4'];
const TAB_LABELS = {
  tab1: 'Tab 1',
  tab2: 'Tab 2',
  tab3: 'Tab 3',
  tab4: 'Tab 4',
};

export default function SettingsPanel({ onSaved }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const token = localStorage.getItem('token');
  const storedUser = JSON.parse(localStorage.getItem('user') || 'null') || {};
  let currentRole = storedUser.role;
  if (!currentRole && token) {
    try { currentRole = JSON.parse(atob(token.split('.')[1])).role; } catch (e) {}
  }

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const res = await getUsers(token);
        setUsers(res || []);
      } catch (err) {
        console.error(err);
        toast.error('Failed to load users');
      }
    };
    loadUsers();
    const onAny = (e) => {
      // reload users when any user's tabs change
      loadUsers();
    };
    window.addEventListener('userTabsAny', onAny);
    return () => window.removeEventListener('userTabsAny', onAny);
  }, [token]);

  const handleSaveUserTabs = async (userId, userTabs) => {
    try {
      await updateUserTabs(userId, userTabs, token);
      toast.success('User tabs updated');
      // refresh users
      const res = await getUsers(token);
      setUsers(res || []);
      // if updated user is current user, update localStorage so sidebar updates immediately
      const current = JSON.parse(localStorage.getItem('user') || 'null');
      if (current && current.id === userId) {
        current.tabs = userTabs;
        localStorage.setItem('user', JSON.stringify(current));
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to update user tabs');
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Per-user Tab Visibility</h2>
      <div className="space-y-6">
        {/* Users section */}
        <section>
          <h3 className="text-lg font-semibold mb-3">Users</h3>
          <div className="space-y-3">
            {(() => {
              const userList = users.filter(u => u.role === 'User');
              if (userList.length === 0) return <div className="p-4 text-sm text-gray-600">No users found.</div>;
              return userList.map(u => {
                const userTabs = {};
                ALL_TABS.forEach(t => { userTabs[t] = !!(u.tabs && u.tabs[t] === true); });
                const canEditUser = (currentRole === 'SuperAdmin' || currentRole === 'Admin');
                return (
                  <div key={u.id} className="p-3 border rounded bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-lg font-semibold">{u.username}</div>
                        <div className="text-sm text-gray-600">{u.email}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <UserTabsEditor initialTabs={userTabs} onSave={(tabs) => handleSaveUserTabs(u.id, tabs)} canEdit={canEditUser} />
                      </div>
                    </div>
                  </div>
                );
              });
            })()}
          </div>
        </section>

        {/* Admins section */}
        <section>
          <h3 className="text-lg font-semibold mb-3">Admins</h3>
          <div className="space-y-3">
            {(() => {
              const adminList = users.filter(u => u.role === 'Admin');
              if (adminList.length === 0) return <div className="p-4 text-sm text-gray-600">No admins found.</div>;
              return adminList.map(u => {
                const userTabs = {};
                ALL_TABS.forEach(t => { userTabs[t] = !!(u.tabs && u.tabs[t] === true); });
                // Only SuperAdmin may edit Admin entries
                const canEditAdmin = currentRole === 'SuperAdmin';
                return (
                  <div key={u.id} className="p-3 border rounded bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-lg font-semibold">{u.username}</div>
                        <div className="text-sm text-gray-600">{u.email}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <UserTabsEditor initialTabs={userTabs} onSave={(tabs) => handleSaveUserTabs(u.id, tabs)} canEdit={canEditAdmin} />
                      </div>
                    </div>
                  </div>
                );
              });
            })()}
          </div>
        </section>
        {/* SuperAdmins section */}
        <section>
          <h3 className="text-lg font-semibold mb-3">SuperAdmins</h3>
          <div className="space-y-3">
            {(() => {
              const superList = users.filter(u => u.role === 'SuperAdmin');
              if (superList.length === 0) return <div className="p-4 text-sm text-gray-600">No superadmins found.</div>;
              return superList.map(u => {
                const userTabs = {};
                ALL_TABS.forEach(t => { userTabs[t] = !!(u.tabs && u.tabs[t] === true); });
                // Only SuperAdmin may edit SuperAdmin entries
                const canEditSuper = currentRole === 'SuperAdmin';
                return (
                  <div key={u.id} className="p-3 border rounded bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-lg font-semibold">{u.username}</div>
                        <div className="text-sm text-gray-600">{u.email}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <UserTabsEditor initialTabs={userTabs} onSave={(tabs) => handleSaveUserTabs(u.id, tabs)} canEdit={canEditSuper} />
                      </div>
                    </div>
                  </div>
                );
              });
            })()}
          </div>
        </section>
      </div>
    </div>
  );
}

function UserTabsEditor({ initialTabs, onSave, canEdit }) {
  const [tabs, setTabs] = useState(initialTabs);
  useEffect(() => setTabs(initialTabs), [initialTabs]);
  return (
    <div className="flex items-center gap-3">
      <div className="flex gap-2">
        {Object.keys(tabs).map(t => (
          <label key={t} className="flex items-center gap-1 text-sm">
            <input type="checkbox" checked={!!tabs[t]} disabled={!canEdit} onChange={() => setTabs(prev => ({ ...prev, [t]: !prev[t] }))} />
            <span>{t}</span>
          </label>
        ))}
      </div>
      <button onClick={() => onSave(tabs)} disabled={!canEdit} className={`px-3 py-1 rounded text-sm ${canEdit ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-500'}`}>
        Save
      </button>
    </div>
  );
}
