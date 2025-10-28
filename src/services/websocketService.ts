import { Server as HTTPServer } from "http";
import { Server as SocketIOServer } from "socket.io";
import { WebSocketMessage } from "../types";
import { EventService } from "./eventService";

export class WebSocketService {
  private io: SocketIOServer;
  private eventService: EventService;

  constructor(server: HTTPServer) {
    this.io = new SocketIOServer(server, {
      cors: {
        origin: process.env.CORS_ORIGIN || "http://localhost:3000",
        methods: ["GET", "POST"],
        credentials: true,
      },
    });

    this.eventService = new EventService();
    this.setupEventHandlers();
  }

  private setupEventHandlers() {
    this.io.on("connection", (socket) => {
      socket.on("join_event", (eventId: string) => {
        socket.join(`event_${eventId}`);
        this.sendAnalyticsToEvent(eventId);
      });

      socket.on("leave_event", (eventId: string) => {
        socket.leave(`event_${eventId}`);
      });

      socket.on("disconnect", () => {});
    });
  }

  async broadcastGuestAdded(eventId: string) {
    const analytics = await this.eventService.getAnalyticsData(eventId);
    if (analytics) {
      const message: WebSocketMessage = {
        type: "guest_added",
        data: analytics,
      };

      this.io.to(`event_${eventId}`).emit("analytics_update", message);
    }
  }

  async broadcastGuestRemoved(eventId: string) {
    const analytics = await this.eventService.getAnalyticsData(eventId);
    if (analytics) {
      const message: WebSocketMessage = {
        type: "guest_removed",
        data: analytics,
      };

      this.io.to(`event_${eventId}`).emit("analytics_update", message);
    }
  }

  async broadcastEventCompleted(eventId: string) {
    const analytics = await this.eventService.getAnalyticsData(eventId);
    if (analytics) {
      const message: WebSocketMessage = {
        type: "event_completed",
        data: analytics,
      };

      this.io.to(`event_${eventId}`).emit("analytics_update", message);
    }
  }

  async broadcastGuestsReset(eventId: string) {
    const analytics = await this.eventService.getAnalyticsData(eventId);
    if (analytics) {
      const message: WebSocketMessage = {
        type: "guests_reset",
        data: analytics,
      };

      this.io.to(`event_${eventId}`).emit("analytics_update", message);
    }
  }

  private async sendAnalyticsToEvent(eventId: string) {
    const analytics = await this.eventService.getAnalyticsData(eventId);
    if (analytics) {
      const message: WebSocketMessage = {
        type: "guest_added",
        data: analytics,
      };

      this.io.to(`event_${eventId}`).emit("analytics_update", message);
    }
  }

  getIO(): SocketIOServer {
    return this.io;
  }
}
