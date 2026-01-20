import Settings from '../models/settings.js';
import jwt from 'jsonwebtoken';
import { addClient, removeClient, broadcast } from '../utils/sse.js';

// Return settings (role-based tab visibility removed — use per-user tabs)
const getSettings = async (req, res) => {
  try {
    // We keep the endpoint for backward compatibility but no longer return role-based tab visibility.
    // Consumers should rely on per-user `tabs` stored on the User document.
    return res.json({ tabs: {} });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};

// Update settings: role-based tab visibility removed.
const updateSettings = async (req, res) => {
  try {
    // For now we do not allow changing global role-based tab visibility via this endpoint.
    // If you need to store other settings, extend this handler carefully.
    return res.status(400).json({ message: 'Role-based tab visibility has been removed. Use per-user tab settings.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};

// SSE stream endpoint
const streamSettings = async (req, res) => {
  res.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
  });
  res.flushHeaders && res.flushHeaders();

  // send a ping comment to keep connection alive
  res.write(': connected\n\n');

  addClient(res);

  req.on('close', () => {
    removeClient(res);
  });
};

export { getSettings, updateSettings, streamSettings };
