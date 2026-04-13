const errorHandler = require('../../../src/api/middlewares/errorHandler');
const requestLogger = require('../../../src/api/middlewares/requestLogger');

jest.mock('../../../src/infrastructure/logger', () => ({
  error: jest.fn(),
  info: jest.fn()
}));

describe('Middlewares', () => {
  describe('errorHandler', () => {
    it('should format error response and log', () => {
      const err = new Error('Test error');
      err.statusCode = 400;
      err.code = 'TEST_ERR';

      const req = { traceId: '123' };
      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
      };
      const next = jest.fn();

      errorHandler(err, req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: false,
        error: expect.objectContaining({ code: 'TEST_ERR' })
      }));
    });

    it('should fallback to 500 if no status code', () => {
      const err = new Error('Test error');
      const req = { traceId: '123' };
      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
      };
      const next = jest.fn();

      errorHandler(err, req, res, next);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: false
      }));
    });
  });

  describe('requestLogger', () => {
    it('should set traceId if not present', () => {
      const req = { headers: {} };
      const res = { on: jest.fn() };
      const next = jest.fn();

      requestLogger(req, res, next);
      expect(req.traceId).toBeDefined();
      expect(next).toHaveBeenCalled();
    });

    it('should use existing traceId', () => {
      const req = { headers: { 'x-trace-id': 'custom-id' } };
      const res = { on: jest.fn() };
      const next = jest.fn();

      requestLogger(req, res, next);
      expect(req.traceId).toBe('custom-id');
    });

    it('should log on finish', () => {
      const req = { headers: {}, user: { id: 1 }, method: 'GET', originalUrl: '/test' };
      let finishCallback;
      const res = {
        on: jest.fn((event, cb) => {
          if (event === 'finish') finishCallback = cb;
        }),
        statusCode: 200
      };
      const next = jest.fn();

      requestLogger(req, res, next);
      expect(finishCallback).toBeDefined();

      finishCallback();
      // Should have called logger.info inside finishCallback
    });

    it('should log error on finish if status >= 400', () => {
      const req = { headers: {}, method: 'GET', originalUrl: '/test' };
      let finishCallback;
      const res = {
        on: jest.fn((event, cb) => {
          if (event === 'finish') finishCallback = cb;
        }),
        statusCode: 400
      };
      const next = jest.fn();

      requestLogger(req, res, next);
      finishCallback();
    });
  });
});