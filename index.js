const WebSocket = require('ws');
const wss = new WebSocket.Server({ port: process.env.PORT || 8080 });

wss.on('connection', (client) => {
  const target = new WebSocket('ws://psychic-scientists.tun.ply.gg');
  client.on('message', (msg, isBinary) => {
    if (target.readyState === WebSocket.OPEN) target.send(msg, { binary: isBinary });
  });
  target.on('message', (msg, isBinary) => {
    if (client.readyState === WebSocket.OPEN) client.send(msg, { binary: isBinary });
  });
  client.on('close', () => target.close());
  target.on('close', () => client.close());
  target.on('error', () => client.close());
});
