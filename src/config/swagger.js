/**
 * OpenAPI 3.0 Document Specification for TaskFlow REST API
 */
const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'TaskFlow REST API Documentation',
    version: '1.0.0',
    description: 'Interactive API documentation for TaskFlow Backend (Node.js + Express + MySQL)',
    contact: {
      name: 'TaskFlow Engineering',
      email: 'dev@taskflow.local'
    }
  },
  servers: [
    {
      url: 'http://localhost:5000/api/v1',
      description: 'Local Development Server'
    }
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Enter your Access Token obtained from /auth/login or /auth/signup'
      }
    },
    schemas: {
      User: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          name: { type: 'string', example: 'Sarah Jenkins' },
          email: { type: 'string', example: 'sarah.j@taskflow.dev' },
          avatarUrl: { type: 'string', example: 'https://ui-avatars.com/api/?name=Sarah+Jenkins' },
          createdAt: { type: 'string', example: '2026-08-25T00:00:00.000Z' }
        }
      },
      Task: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          title: { type: 'string', example: 'Design Auth Flow Wireframes' },
          description: { type: 'string', example: 'Create Figma mockups for Flutter UI' },
          status: { type: 'string', enum: ['TODO', 'IN_PROGRESS', 'DONE'], example: 'IN_PROGRESS' },
          dueDate: { type: 'string', example: '2026-08-28T18:00:00.000Z' },
          createdAt: { type: 'string', example: '2026-08-25T00:00:00.000Z' },
          createdBy: { $ref: '#/components/schemas/User' },
          assignee: { $ref: '#/components/schemas/User' }
        }
      }
    }
  },
  security: [
    {
      bearerAuth: []
    }
  ],
  paths: {
    '/health': {
      get: {
        summary: 'Health Check',
        description: 'Returns status of REST API server and MySQL connection pool',
        tags: ['Health Check'],
        security: [],
        responses: {
          200: { description: 'API and Database fully operational' },
          503: { description: 'Database connection failed' }
        }
      }
    },
    '/auth/signup': {
      post: {
        summary: 'Register New User',
        tags: ['Authentication'],
        security: [],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email', 'password'],
                properties: {
                  name: { type: 'string', example: 'Developer Test' },
                  email: { type: 'string', example: 'developer@taskflow.dev' },
                  password: { type: 'string', example: 'password123' }
                }
              }
            }
          }
        },
        responses: {
          201: { description: 'User registered successfully' },
          409: { description: 'Email already registered' }
        }
      }
    },
    '/auth/login': {
      post: {
        summary: 'Authenticate User & Issue Tokens',
        tags: ['Authentication'],
        security: [],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', example: 'sarah.j@taskflow.dev' },
                  password: { type: 'string', example: 'password123' }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'Login successful' },
          401: { description: 'Invalid email or password' }
        }
      }
    },
    '/auth/refresh-token': {
      post: {
        summary: 'Refresh Access Token',
        tags: ['Authentication'],
        security: [],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['refreshToken'],
                properties: {
                  refreshToken: { type: 'string', example: 'eyJhbGciOiJIUzI1Ni...' }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'New access token issued' }
        }
      }
    },
    '/auth/logout': {
      post: {
        summary: 'Logout User',
        tags: ['Authentication'],
        security: [],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  refreshToken: { type: 'string', example: 'eyJhbGciOiJIUzI1Ni...' }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'Logged out successfully' }
        }
      }
    },
    '/auth/me': {
      get: {
        summary: 'Get Current Authenticated User',
        tags: ['Authentication'],
        responses: {
          200: { description: 'User profile retrieved' }
        }
      }
    },
    '/users': {
      get: {
        summary: 'List All Team Members',
        tags: ['Team Members'],
        responses: {
          200: { description: 'List of team members with assigned task counts' }
        }
      }
    },
    '/tasks': {
      get: {
        summary: 'List Tasks (with filters, search & pagination)',
        tags: ['Task Management'],
        parameters: [
          { name: 'status', in: 'query', schema: { type: 'string', enum: ['TODO', 'IN_PROGRESS', 'DONE'] } },
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'assigneeId', in: 'query', schema: { type: 'integer' } },
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } }
        ],
        responses: {
          200: { description: 'Paginated list of tasks' }
        }
      },
      post: {
        summary: 'Create Task',
        tags: ['Task Management'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['title'],
                properties: {
                  title: { type: 'string', example: 'Build Swagger Documentation UI' },
                  description: { type: 'string', example: 'Add interactive API documentation interface' },
                  status: { type: 'string', enum: ['TODO', 'IN_PROGRESS', 'DONE'], example: 'IN_PROGRESS' },
                  assigneeId: { type: 'integer', example: 2 },
                  dueDate: { type: 'string', example: '2026-08-30T18:00:00.000Z' }
                }
              }
            }
          }
        },
        responses: {
          201: { description: 'Task created successfully' }
        }
      }
    },
    '/tasks/{id}': {
      get: {
        summary: 'Get Task Details',
        tags: ['Task Management'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Task details' }, 404: { description: 'Task not found' } }
      },
      put: {
        summary: 'Update Task',
        tags: ['Task Management'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  description: { type: 'string' },
                  status: { type: 'string', enum: ['TODO', 'IN_PROGRESS', 'DONE'] },
                  assigneeId: { type: 'integer' },
                  dueDate: { type: 'string' }
                }
              }
            }
          }
        },
        responses: { 200: { description: 'Task updated' } }
      },
      delete: {
        summary: 'Delete Task',
        tags: ['Task Management'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Task deleted' } }
      }
    }
  }
};

module.exports = swaggerDocument;
