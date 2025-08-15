const WebSocket = require('ws');
const readline = require('readline');

// Create WebSocket connection
const ws = new WebSocket('ws://localhost:8001/socket.io/?EIO=4&transport=websocket');

// Create readline interface for console input
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Connection opened
ws.on('open', function() {
  console.log('Connected to the WebSocket server!');
  console.log('Type a message and press Enter to send:');
  
  // Format: "42" + JSON.stringify([event_name, data])
  console.log('Sending getProviders request');
  ws.send('42["getProviders"]');
});

// Listen for messages
ws.on('message', function(data) {
  try {
    const dataStr = data.toString();
    console.log('\nServer response (raw):', dataStr);
    
    // Socket.io message formats:
    // 0 = connect
    // 2 = ping
    // 3 = pong
    // 40 = message, no data
    // 42 = message, with data: ["event_name", payload]
    if (dataStr.startsWith('42')) {
      const jsonStr = dataStr.substring(2);
      const parsedData = JSON.parse(jsonStr);
      console.log('Event:', parsedData[0]);
      console.log('Data:', JSON.stringify(parsedData[1], null, 2));
    }
  } catch (e) {
    console.log('Error parsing response:', e.message);
  }
  rl.prompt();
});

// Handle errors
ws.on('error', function(error) {
  console.error('WebSocket Error:', error.message);
});

// Connection closed
ws.on('close', function() {
  console.log('Connection closed');
  rl.close();
  process.exit(0);
});

// Read input from console
rl.on('line', (input) => {
  if (input.toLowerCase() === 'exit') {
    console.log('Closing connection...');
    ws.close();
    return;
  }
  
  // Send message as Socket.io protocol format
  if (input.startsWith('get:providers')) {
    console.log('Sending getProviders request');
    ws.send('42["getProviders"]');
  } 
  else if (input.startsWith('get:models')) {
    console.log('Sending getModels request');
    // Format for getModels with pagination
    const params = { page: 1, pageSize: 10 };
    ws.send(`42["getModels",${JSON.stringify(params)}]`);
  }
  else if (input.startsWith('agent:')) {
    // Parse agent command format: agent:agent_id:content
    const parts = input.split(':');
    if (parts.length >= 3) {
      const agentId = parts[1];
      const content = parts.slice(2).join(':');
      const message = {
        type: "agent_request",
        agent_id: agentId,
        content: content,
        thread_id: "test-thread-" + Date.now(),
      };
      console.log('Sending agent request:', JSON.stringify(message));
      ws.send(`42["agentRequest",${JSON.stringify(message)}]`);
    }
  }
  else {
    // Just send as plain message with socket.io format
    ws.send(`42["message","${input}"]`);
  }
});

// Handle CTRL+C
rl.on('SIGINT', () => {
  console.log('\nClosing connection...');
  ws.close();
  rl.close();
  process.exit(0);
});