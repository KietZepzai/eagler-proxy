const WebSocket = require('ws');
const wss = new WebSocket.Server({ port: process.env.PORT || 8080 });

wss.on('connection', (client) => {
  const queue = [];
  const target = new WebSocket('ws://psychic-squiggle.tun.ply.gg');

  target.on('open', () => {
    while (queue.length > 0) {
      const { msg, isBinary } = queue.shift();
      target.send(msg, { binary: isBinary });
    }
  });

  client.on('message', (msg, isBinary) => {
    if (target.readyState === WebSocket.OPEN) {
      target.send(msg, { binary: isBinary });
    } else if (target.readyState === WebSocket.CONNECTING) {
      queue.push({ msg, isBinary });
    }
  });

  target.on('message', (msg, isBinary) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(msg, { binary: isBinary });
    }
  });

  client.on('close', () => target.close());
  target.on('close', () => client.close());
  target.on('error', () => client.close());
  client.on('error', () => target.close());
});
