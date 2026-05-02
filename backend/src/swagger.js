const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Hydrology NHPC API',
      version: 'v1',
      description: 'NHPC Annexure-II compliant hydrology integration API',
    },
    paths: {
      '/api/v1/realtime': {
        get: {
          summary: 'Get latest data per station',
          responses: {
            200: { description: 'Latest realtime records' },
          },
        },
      },
      '/api/v1/stations': {
        get: {
          summary: 'List all stations',
          responses: {
            200: { description: 'Station list' },
          },
        },
      },
      '/api/v1/stations/{station_id}/data': {
        get: {
          summary: 'Get station historical data',
          parameters: [
            { in: 'path', name: 'station_id', required: true, schema: { type: 'string' } },
            { in: 'query', name: 'startDate', schema: { type: 'string', format: 'date-time' } },
            { in: 'query', name: 'endDate', schema: { type: 'string', format: 'date-time' } },
          ],
          responses: {
            200: { description: 'Historical records' },
          },
        },
      },
      '/api/v1/data': {
        post: {
          summary: 'Ingest sensor data',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/NhpcDataRecord' },
              },
            },
          },
          responses: {
            200: { description: 'Ingest result' },
          },
        },
      },
      '/api/v1/nhpc/push': {
        post: {
          summary: 'Push latest data to NHPC endpoint',
          responses: {
            200: { description: 'Push status' },
          },
        },
      },
      '/api/v1/export.csv': {
        get: {
          summary: 'Download CSV export',
          parameters: [
            { in: 'query', name: 'station_id', required: true, schema: { type: 'string' } },
            { in: 'query', name: 'startDate', schema: { type: 'string', format: 'date-time' } },
            { in: 'query', name: 'endDate', schema: { type: 'string', format: 'date-time' } },
          ],
          responses: {
            200: { description: 'CSV file' },
          },
        },
      },
      '/api/v1/health': {
        get: {
          summary: 'Deep health check',
          responses: {
            200: { description: 'Service health' },
          },
        },
      },
    },
    components: {
      securitySchemes: {
        ApiKeyAuth: {
          type: 'apiKey',
          in: 'header',
          name: 'x-api-key',
        },
      },
      schemas: {
        NhpcDataRecord: {
          type: 'object',
          properties: {
            project_id: { type: 'string', example: 'PRJ_01' },
            station_id: { type: 'string', example: 'ST001' },
            location: { type: 'string', example: 'Vasudhara' },
            timestamp: { type: 'string', format: 'date-time', example: '2026-02-17T12:00:00.000Z' },
            water_level: { type: 'number', example: 2.45 },
            discharge: { type: 'number', example: 123.4 },
            velocity: { type: 'number', example: 2.1 },
            battery_voltage: { type: 'number', example: 12.4 },
            network_status: { type: 'string', example: 'online' },
          },
        },
      },
    },
    security: [{ ApiKeyAuth: [] }],
  },
  apis: [],
};

module.exports = swaggerJsdoc(options);
