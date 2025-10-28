import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import helmet from "helmet";
import { createServer } from "http";
import morgan from "morgan";
import { setupSwagger } from "./config/swagger";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";
import eventsRouter, { setWebSocketService } from "./routes/events";
import { EventService } from "./services/eventService";
import { WebSocketService } from "./services/websocketService";

dotenv.config();

const app = express();
const server = createServer(app);
const port = process.env.PORT || 3001;

const wsService = new WebSocketService(server);
setWebSocketService(wsService);
app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:3000",
    credentials: true,
  })
);
app.use(morgan("combined"));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Health check endpoint
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: API is running
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Mini Guestbook API is running"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 environment:
 *                   type: string
 *                   example: "development"
 */
app.get("/health", (req, res) => {
  res.json({
    success: true,
    message: "Mini Guestbook API is running",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || "development",
  });
});

setupSwagger(app);

app.use("/api/events", eventsRouter);

app.use(notFoundHandler);
app.use(errorHandler);

const eventService = new EventService();
setInterval(async () => {
  try {
    await eventService.checkAndCompleteExpiredEvents();
  } catch (error) {}
}, parseInt(process.env.AUTO_COMPLETE_INTERVAL || "3600000"));

server.listen(port, () => {});

process.on("SIGTERM", () => {
  server.close(() => {
    process.exit(0);
  });
});

process.on("SIGINT", () => {
  server.close(() => {
    process.exit(0);
  });
});

export default app;
