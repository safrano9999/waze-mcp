// Source of truth: SCRIPTS/githubactions. Generated copies are overwritten.
// Run only inside the candidate image on a GitHub Actions runner.
import assert from 'node:assert/strict';
const sdk = '/usr/local/lib/node_modules/supergateway/node_modules/@modelcontextprotocol/sdk/dist/esm';
const { Client } = await import(`${sdk}/client/index.js`);
const { StreamableHTTPClientTransport } = await import(`${sdk}/client/streamableHttp.js`);

for (let attempt = 0; attempt < 2; attempt++) {
  const client = new Client({ name: 'waze-http-smoke', version: '1' });
  const transport = new StreamableHTTPClientTransport(new URL('http://127.0.0.1:8000/mcp'));
  try {
    await client.connect(transport);
    assert(transport.sessionId, 'Stateful HTTP must return a session ID');
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map(tool => tool.name).sort(), ['geocode_address', 'get_routes', 'get_travel_time']);
    const travel = tools.find(tool => tool.name === 'get_travel_time');
    assert(travel.inputSchema.properties.origin);
    assert(travel.inputSchema.properties.destination);
    assert.deepEqual(travel.inputSchema.properties.region.enum, ['us', 'eu', 'il', 'au']);
    assert.equal(travel.inputSchema.properties.region.default, 'eu');
    await transport.terminateSession();
  } finally {
    await client.close();
  }
}
console.log('HTTP initialization, independent sessions and all three tool schemas passed.');
