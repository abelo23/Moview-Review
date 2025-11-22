const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Movie API',
      version: '1.0.0',
      description: 'A comprehensive movie review and management API with JWT authentication',
      contact: {
        name: 'API Support',
        email: 'support@movieapi.com'
      },
    },
    servers: [
      {
        url: process.env.API_URL || 'http://localhost:5000/api',
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter JWT token in the format: Bearer <token>'
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              example: 1
            },
            username: {
              type: 'string',
              example: 'john_doe'
            },
            email: {
              type: 'string',
              example: 'john@example.com'
            },
            createdAt: {
              type: 'string',
              format: 'date-time'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time'
            }
          }
        },
        Movie: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              example: 1
            },
            title: {
              type: 'string',
              example: 'Inception'
            },
            releaseYear: {
              type: 'integer',
              example: 2010
            },
            isReviewed: {
              type: 'boolean',
              example: true
            },
            imageUrl: {
              type: 'string',
              example: 'https://example.com/poster.jpg'
            },
            imageAlt: {
              type: 'string',
              example: 'Inception movie poster'
            },
            description: {
              type: 'string',
              example: 'A mind-bending thriller about dream sharing'
            },
            genre: {
              type: 'string',
              example: 'Sci-Fi'
            },
            userId: {
              type: 'integer',
              example: 1
            },
            createdAt: {
              type: 'string',
              format: 'date-time'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time'
            }
          }
        },
        Review: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              example: 1
            },
            content: {
              type: 'string',
              example: 'Amazing movie with great visuals!'
            },
            rating: {
              type: 'integer',
              minimum: 1,
              maximum: 5,
              example: 5
            },
            userId: {
              type: 'integer',
              example: 1
            },
            movieId: {
              type: 'integer',
              example: 1
            },
            createdAt: {
              type: 'string',
              format: 'date-time'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time'
            }
          }
        },
        AuthResponse: {
          type: 'object',
          properties: {
            token: {
              type: 'string',
              description: 'JWT token for authenticated requests'
            },
            user: {
              $ref: '#/components/schemas/User'
            },
            msg: {
              type: 'string',
              example: 'User registered successfully'
            }
          }
        },
        Error: {
          type: 'object',
          properties: {
            message: {
              type: 'string',
              example: 'Error message description'
            },
            errors: {
              type: 'array',
              items: {
                type: 'object'
              }
            }
          }
        }
      },
      responses: {
        Unauthorized: {
          description: 'Unauthorized - Missing or invalid token',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              },
              examples: {
                noToken: {
                  value: {
                    message: 'Access denied. No token provided.'
                  }
                },
                invalidToken: {
                  value: {
                    message: 'Invalid token.'
                  }
                },
                expiredToken: {
                  value: {
                    message: 'Token expired.'
                  }
                }
              }
            }
          }
        },
        Forbidden: {
          description: 'Forbidden - Insufficient permissions',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              },
              example: {
                message: 'Not authorized to delete this review'
              }
            }
          }
        }
      }
    }
  },
  apis: ['./routes/*.js'], 
};

const specs = swaggerJsdoc(options);

module.exports = {
  specs,
  swaggerUi
};