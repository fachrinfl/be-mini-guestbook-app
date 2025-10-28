import { EventStatus, Gender, PrismaClient } from "@prisma/client";
import { EventService } from "./services/eventService";

const prisma = new PrismaClient();
const eventService = new EventService();

async function seedDatabase() {
  try {
    await prisma.guest.deleteMany();
    await prisma.event.deleteMany();

    const events = await Promise.all([
      prisma.event.create({
        data: {
          name: "Tech Conference 2024",
          status: EventStatus.ACTIVE,
          startedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
          guests: {
            create: [
              {
                name: "John Smith",
                gender: Gender.MALE,
                createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
              },
              {
                name: "Sarah Johnson",
                gender: Gender.FEMALE,
                createdAt: new Date(Date.now() - 90 * 60 * 1000),
              },
              {
                name: "Mike Chen",
                gender: Gender.MALE,
                createdAt: new Date(Date.now() - 60 * 60 * 1000),
              },
              {
                name: "Emily Davis",
                gender: Gender.FEMALE,
                createdAt: new Date(Date.now() - 30 * 60 * 1000),
              },
              {
                name: "David Wilson",
                gender: Gender.MALE,
                createdAt: new Date(Date.now() - 15 * 60 * 1000),
              },
            ],
          },
        },
      }),

      prisma.event.create({
        data: {
          name: "Wedding Reception",
          status: EventStatus.COMPLETED,
          startedAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
          completedAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
          guests: {
            create: [
              {
                name: "Alice Brown",
                gender: Gender.FEMALE,
                createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
              },
              {
                name: "Bob Taylor",
                gender: Gender.MALE,
                createdAt: new Date(Date.now() - 3.5 * 60 * 60 * 1000),
              },
              {
                name: "Carol White",
                gender: Gender.FEMALE,
                createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
              },
              {
                name: "Daniel Green",
                gender: Gender.MALE,
                createdAt: new Date(Date.now() - 2.5 * 60 * 60 * 1000),
              },
              {
                name: "Eva Martinez",
                gender: Gender.FEMALE,
                createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
              },
              {
                name: "Frank Anderson",
                gender: Gender.MALE,
                createdAt: new Date(Date.now() - 1.5 * 60 * 60 * 1000),
              },
              {
                name: "Grace Lee",
                gender: Gender.FEMALE,
                createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
              },
            ],
          },
        },
      }),

      prisma.event.create({
        data: {
          name: "Company Annual Meeting",
          status: EventStatus.ACTIVE,
          startedAt: new Date(Date.now() - 30 * 60 * 1000),
          guests: {
            create: [
              {
                name: "Henry Kim",
                gender: Gender.MALE,
                createdAt: new Date(Date.now() - 25 * 60 * 1000),
              },
              {
                name: "Isabella Garcia",
                gender: Gender.FEMALE,
                createdAt: new Date(Date.now() - 20 * 60 * 1000),
              },
            ],
          },
        },
      }),

      prisma.event.create({
        data: {
          name: "Product Launch Event",
          status: EventStatus.ACTIVE,
          startedAt: new Date(Date.now() - 10 * 60 * 1000),
        },
      }),

      prisma.event.create({
        data: {
          name: "Old Conference",
          status: EventStatus.ACTIVE,
          startedAt: new Date(Date.now() - 25 * 60 * 60 * 1000),
          guests: {
            create: [
              {
                name: "Old Guest 1",
                gender: Gender.MALE,
                createdAt: new Date(Date.now() - 25 * 60 * 60 * 1000),
              },
              {
                name: "Old Guest 2",
                gender: Gender.FEMALE,
                createdAt: new Date(Date.now() - 24.5 * 60 * 60 * 1000),
              },
            ],
          },
        },
      }),
    ]);

    const totalGuests = await prisma.guest.count();

    for (const event of events) {
      const guestCount = await prisma.guest.count({
        where: { eventId: event.id },
      });

      const maleCount = await prisma.guest.count({
        where: { eventId: event.id, gender: Gender.MALE },
      });

      const femaleCount = await prisma.guest.count({
        where: { eventId: event.id, gender: Gender.FEMALE },
      });
    }
  } catch (error) {
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  seedDatabase().catch((error) => {
    process.exit(1);
  });
}

export { seedDatabase };
