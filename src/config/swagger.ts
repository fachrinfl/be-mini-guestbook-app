import { Express } from "express";
import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Mini Guestbook API",
      version: "1.0.0",
      description:
        "A simple guestbook application API for recording event attendees with real-time analytics",
      contact: {
        name: "API Support",
        email: "support@example.com",
      },
    },
    servers: [
      {
        url:
          process.env.NODE_ENV === "production"
            ? "https://be-mini-guestbook-app-production.up.railway.app"
            : "http://localhost:3001",
        description:
          process.env.NODE_ENV === "production"
            ? "Production server"
            : "Development server",
      },
    ],
    components: {
      schemas: {
        Event: {
          type: "object",
          properties: {
            id: {
              type: "string",
              format: "uuid",
              description: "Unique identifier for the event",
            },
            name: {
              type: "string",
              description: "Name of the event",
              maxLength: 100,
            },
            startedAt: {
              type: "string",
              format: "date-time",
              description: "When the event started",
            },
            completedAt: {
              type: "string",
              format: "date-time",
              nullable: true,
              description: "When the event was completed",
            },
            status: {
              type: "string",
              enum: ["ACTIVE", "COMPLETED"],
              description: "Current status of the event",
            },
            createdAt: {
              type: "string",
              format: "date-time",
              description: "When the event was created",
            },
            updatedAt: {
              type: "string",
              format: "date-time",
              description: "When the event was last updated",
            },
          },
        },
        Guest: {
          type: "object",
          properties: {
            id: {
              type: "string",
              format: "uuid",
              description: "Unique identifier for the guest",
            },
            eventId: {
              type: "string",
              format: "uuid",
              description: "ID of the event this guest belongs to",
            },
            name: {
              type: "string",
              description: "Name of the guest",
              maxLength: 50,
            },
            gender: {
              type: "string",
              enum: ["MALE", "FEMALE"],
              description: "Gender of the guest",
            },
            createdAt: {
              type: "string",
              format: "date-time",
              description: "When the guest was added",
            },
          },
        },
        CreateEventRequest: {
          type: "object",
          required: ["name"],
          properties: {
            name: {
              type: "string",
              description: "Name of the event",
              maxLength: 100,
              example: "Tech Conference 2024",
            },
          },
        },
        CreateGuestRequest: {
          type: "object",
          required: ["name", "gender"],
          properties: {
            name: {
              type: "string",
              description: "Name of the guest",
              maxLength: 50,
              example: "John Doe",
            },
            gender: {
              type: "string",
              enum: ["MALE", "FEMALE"],
              description: "Gender of the guest",
              example: "MALE",
            },
          },
        },
        EventDetailsResponse: {
          type: "object",
          properties: {
            id: {
              type: "string",
              format: "uuid",
            },
            name: {
              type: "string",
            },
            startedAt: {
              type: "string",
              format: "date-time",
            },
            completedAt: {
              type: "string",
              format: "date-time",
              nullable: true,
            },
            status: {
              type: "string",
              enum: ["ACTIVE", "COMPLETED"],
            },
            totalGuests: {
              type: "integer",
              description: "Total number of guests",
            },
            maleGuests: {
              type: "integer",
              description: "Number of male guests",
            },
            femaleGuests: {
              type: "integer",
              description: "Number of female guests",
            },
            guests: {
              type: "array",
              items: {
                $ref: "#/components/schemas/Guest",
              },
            },
          },
        },
        AnalyticsData: {
          type: "object",
          properties: {
            total: {
              type: "integer",
              description: "Total number of guests",
            },
            male: {
              type: "integer",
              description: "Number of male guests",
            },
            female: {
              type: "integer",
              description: "Number of female guests",
            },
            hourly: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  hour: {
                    type: "string",
                    format: "date-time",
                    description: "Hour timestamp",
                  },
                  count: {
                    type: "integer",
                    description: "Number of guests in this hour",
                  },
                },
              },
            },
            status: {
              type: "string",
              enum: ["ACTIVE", "COMPLETED"],
            },
          },
        },
        Error: {
          type: "object",
          properties: {
            success: {
              type: "boolean",
              example: false,
            },
            error: {
              type: "object",
              properties: {
                message: {
                  type: "string",
                  description: "Error message",
                },
                stack: {
                  type: "string",
                  description: "Stack trace (only in development)",
                },
              },
            },
          },
        },
        SuccessResponse: {
          type: "object",
          properties: {
            success: {
              type: "boolean",
              example: true,
            },
            data: {
              type: "object",
              description: "Response data",
            },
            message: {
              type: "string",
              description: "Success message",
            },
          },
        },
      },
    },
    tags: [
      {
        name: "Events",
        description: "Event management endpoints",
      },
      {
        name: "Guests",
        description: "Guest management endpoints",
      },
      {
        name: "Health",
        description: "Health check endpoints",
      },
    ],
  },
  apis: ["./src/routes/*.ts"],
};

const specs = swaggerJsdoc(options);

export const setupSwagger = (app: Express) => {
  app.use(
    "/api-docs",
    swaggerUi.serve,
    swaggerUi.setup(specs, {
      explorer: true,
      customCss: ".swagger-ui .topbar { display: none }",
      customSiteTitle: "Mini Guestbook API Documentation",
    })
  );
};

export default specs;
