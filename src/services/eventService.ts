import {
  AnalyticsData,
  CreateEventRequest,
  CreateEventResponse,
  EventDetailsResponse,
  EventStatus,
  EventSummaryResponse,
  Gender,
  HourlyAnalytics,
} from "../types";
import { prisma } from "./prisma";

export class EventService {
  async createEvent(data: CreateEventRequest): Promise<CreateEventResponse> {
    const event = await prisma.event.create({
      data: {
        name: data.name,
        startedAt: new Date(),
        status: EventStatus.ACTIVE,
      },
    });

    return {
      id: event.id,
      name: event.name,
      startedAt: event.startedAt,
      status: event.status as EventStatus,
    };
  }

  async getAllEvents(): Promise<CreateEventResponse[]> {
    const events = await prisma.event.findMany({
      orderBy: { createdAt: "desc" },
    });

    return events.map((event) => ({
      id: event.id,
      name: event.name,
      startedAt: event.startedAt,
      status: event.status as EventStatus,
    }));
  }

  async getEventDetails(eventId: string): Promise<EventDetailsResponse | null> {
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: {
        guests: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!event) {
      return null;
    }

    const totalGuests = event.guests.length;
    const maleGuests = event.guests.filter(
      (g) => g.gender === Gender.MALE
    ).length;
    const femaleGuests = event.guests.filter(
      (g) => g.gender === Gender.FEMALE
    ).length;

    return {
      id: event.id,
      name: event.name,
      startedAt: event.startedAt,
      completedAt: event.completedAt || undefined,
      status: event.status as EventStatus,
      totalGuests,
      maleGuests,
      femaleGuests,
      guests: event.guests.map((guest) => ({
        id: guest.id,
        name: guest.name,
        gender: guest.gender as Gender,
        createdAt: guest.createdAt,
      })),
    };
  }

  async completeEvent(eventId: string): Promise<EventSummaryResponse | null> {
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: {
        guests: true,
      },
    });

    if (!event) {
      return null;
    }

    const completedAt = new Date();
    const duration = this.calculateDuration(event.startedAt, completedAt);

    const updatedEvent = await prisma.event.update({
      where: { id: eventId },
      data: {
        status: EventStatus.COMPLETED,
        completedAt,
      },
    });

    const totalGuests = event.guests.length;
    const maleGuests = event.guests.filter(
      (g) => g.gender === Gender.MALE
    ).length;
    const femaleGuests = event.guests.filter(
      (g) => g.gender === Gender.FEMALE
    ).length;

    return {
      id: updatedEvent.id,
      name: updatedEvent.name,
      startedAt: updatedEvent.startedAt,
      completedAt: updatedEvent.completedAt!,
      duration,
      totalGuests,
      maleGuests,
      femaleGuests,
    };
  }

  async resetGuests(eventId: string): Promise<boolean> {
    const event = await prisma.event.findUnique({
      where: { id: eventId },
    });

    if (!event) {
      return false;
    }

    await prisma.guest.deleteMany({
      where: { eventId },
    });

    return true;
  }

  async getEventCSV(eventId: string): Promise<string | null> {
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: {
        guests: {
          orderBy: { createdAt: "asc" },
        },
      },
    });

    if (!event) {
      return null;
    }

    const csvHeader = "Name,Gender,Created At\n";
    const csvRows = event.guests
      .map(
        (guest) =>
          `${guest.name},${guest.gender},${guest.createdAt.toISOString()}`
      )
      .join("\n");

    return csvHeader + csvRows;
  }

  async getAnalyticsData(eventId: string): Promise<AnalyticsData | null> {
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: {
        guests: true,
      },
    });

    if (!event) {
      return null;
    }

    const total = event.guests.length;
    const male = event.guests.filter((g) => g.gender === Gender.MALE).length;
    const female = event.guests.filter(
      (g) => g.gender === Gender.FEMALE
    ).length;

    const hourly = this.generateHourlyAnalytics(event.guests, event.startedAt);

    return {
      total,
      male,
      female,
      hourly,
      status: event.status as EventStatus,
    };
  }

  async checkAndCompleteExpiredEvents(): Promise<void> {
    const expiredEvents = await prisma.event.findMany({
      where: {
        status: EventStatus.ACTIVE,
        startedAt: {
          lte: new Date(Date.now() - 24 * 60 * 60 * 1000),
        },
      },
    });

    for (const event of expiredEvents) {
      await prisma.event.update({
        where: { id: event.id },
        data: {
          status: EventStatus.COMPLETED,
          completedAt: new Date(),
        },
      });
    }
  }

  private calculateDuration(startedAt: Date, completedAt: Date): string {
    const diff = completedAt.getTime() - startedAt.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    if (hours > 0) {
      return `${hours}h ${minutes}m ${seconds}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    } else {
      return `${seconds}s`;
    }
  }

  private generateHourlyAnalytics(
    guests: any[],
    eventStart: Date
  ): HourlyAnalytics[] {
    const hourly: { [key: string]: number } = {};

    const now = new Date();
    const startHour = new Date(eventStart);
    startHour.setMinutes(0, 0, 0);

    for (let i = 0; i < 24; i++) {
      const hour = new Date(startHour.getTime() + i * 60 * 60 * 1000);
      hourly[hour.toISOString()] = 0;
    }
    guests.forEach((guest) => {
      const guestHour = new Date(guest.createdAt);
      guestHour.setMinutes(0, 0, 0);
      const hourKey = guestHour.toISOString();

      if (hourly.hasOwnProperty(hourKey)) {
        hourly[hourKey]++;
      }
    });

    return Object.entries(hourly).map(([hour, count]) => ({
      hour,
      count,
    }));
  }
}
