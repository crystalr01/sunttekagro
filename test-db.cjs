const net = require('net');

const host = 'ep-autumn-thunder-az8yoro4-pooler.c-3.ap-southeast-1.aws.neon.tech';
const port = 5432;

console.log(`Attempting to connect to ${host}:${port}...`);

const socket = new net.Socket();

socket.setTimeout(5000);

socket.on('connect', () => {
  console.log('Successfully connected to the database server port!');
  socket.destroy();
});

socket.on('timeout', () => {
  console.error('Connection timed out. The server is unreachable from this network.');
  socket.destroy();
});

socket.on('error', (err) => {
  console.error(`Connection error: ${err.message}`);
});

socket.connect(port, host);
