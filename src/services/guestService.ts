import { CreateGuestRequest, Gender, GuestResponse } from "../types";
import { prisma } from "./prisma";

export class GuestService {
  async createGuest(
    eventId: string,
    data: CreateGuestRequest
  ): Promise<GuestResponse | null> {
    const event = await prisma.event.findUnique({
      where: { id: eventId },
    });

    if (!event || event.status !== "ACTIVE") {
      return null;
    }

    const guest = await prisma.guest.create({
      data: {
        eventId,
        name: data.name,
        gender: data.gender,
      },
    });

    return {
      id: guest.id,
      name: guest.name,
      gender: guest.gender as Gender,
      createdAt: guest.createdAt,
    };
  }

  async getGuestsByEvent(eventId: string): Promise<GuestResponse[]> {
    const guests = await prisma.guest.findMany({
      where: { eventId },
      orderBy: { createdAt: "desc" },
    });

    return guests.map((guest) => ({
      id: guest.id,
      name: guest.name,
      gender: guest.gender as Gender,
      createdAt: guest.createdAt,
    }));
  }

  async deleteGuest(eventId: string, guestId: string): Promise<boolean> {
    const guest = await prisma.guest.findFirst({
      where: {
        id: guestId,
        eventId,
      },
    });

    if (!guest) {
      return false;
    }

    await prisma.guest.delete({
      where: { id: guestId },
    });

    return true;
  }
}
