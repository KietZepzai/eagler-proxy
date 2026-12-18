const http = require('http');
const WebSocket = require('ws');

let currentTarget = '';

const server = http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/update-tunnel') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      currentTarget = body.trim().replace('https://', 'wss://');
      console.log('Updated tunnel to:', currentTarget);
      res.writeHead(200);
      res.end('OK');
    });
  } else {
    res.writeHead(200);
    res.end('Current target: ' + currentTarget);
  }
});

const wss = new WebSocket.Server({ server });

wss.on('connection', (client) => {
  if (!currentTarget) return client.close();
  const queue = [];
  const target = new WebSocket(currentTarget);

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

server.listen(process.env.PORT || 8080);
