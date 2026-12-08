import http from 'http';
import type { AddressInfo } from 'net';
import { app } from '../../src/server/index';

describe('Express server integration', () => {
  let server: http.Server;
  let baseUrl: string;

  beforeAll((done) => {
    server = app.listen(0, '127.0.0.1', () => {
      const { port } = server.address() as AddressInfo;
      baseUrl = `http://127.0.0.1:${port}`;
      done();
    });
  });

  afterAll((done) => {
    server.close(done);
  });

  it('GET /api/health returns 200 with healthy status JSON', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toMatch(/application\/json/i);

    const body = (await res.json()) as { status: string; mode: string; timestamp: string };
    expect(body.status).toBe('healthy');
    expect(body.mode).toBe('session-store');
    expect(typeof body.timestamp).toBe('string');
  });

  it('GET /api/nope returns JSON 404 for unknown API routes', async () => {
    const res = await fetch(`${baseUrl}/api/nope`);
    expect(res.status).toBe(404);
    expect(res.headers.get('content-type')).toMatch(/application\/json/i);

    const body = (await res.json()) as { error: string };
    expect(body).toEqual({ error: 'Not found' });
  });
});
