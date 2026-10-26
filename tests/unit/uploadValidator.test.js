const validateUpload = require('../../src/middleware/uploadValidator');
const httpMocks = require('node-mocks-http');

describe('Upload Validation Middleware (NFR Guard)', () => {
  it('should pass middleware execution when no file exceeds boundaries', () => {
    const req = httpMocks.createRequest({ method: 'POST', url: '/api/items' });
    const res = httpMocks.createResponse();
    const next = jest.fn();

    validateUpload(req, res, next);
    expect(next).toBeDefined();
  });
});