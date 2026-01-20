const clients = [];

export function addClient(res) {
  clients.push(res);
}

export function removeClient(res) {
  const idx = clients.indexOf(res);
  if (idx !== -1) clients.splice(idx, 1);
}

export function broadcast(eventName, data) {
  const payload = JSON.stringify(data);
  clients.forEach((client) => {
    try {
      client.write(`event: ${eventName}\n`);
      client.write(`data: ${payload}\n\n`);
    } catch (e) {
      // ignore per-client errors
    }
  });
}

export default { addClient, removeClient, broadcast };
