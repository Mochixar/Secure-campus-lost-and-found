const request = require('supertest');
const app = require('../../src/app');

describe('Items API Integration Tests', () => {
  it('GET /api/items - should return item catalog within 2000ms SLA', async () => {
    const res = await request(app).get('/api/items');

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('items');
    expect(parseInt(res.headers['x-response-time-ms'])).toBeLessThan(2000);
  });

  it('GET /api/items - should mask encrypted hidden attributes from public responses', async () => {
    const res = await request(app).get('/api/items');

    expect(res.statusCode).toEqual(200);
    res.body.items.forEach(item => {
      expect(item.hiddenTraitEncrypted).toBeUndefined();
    });
  });
});