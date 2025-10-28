import { NextFunction, Request, Response, Router } from "express";
import { createError } from "../middleware/errorHandler";
import { validateCreateEvent, validateEventId } from "../middleware/validation";
import { EventService } from "../services/eventService";
import { GuestService } from "../services/guestService";
import { WebSocketService } from "../services/websocketService";

/**
 * @swagger
 * components:
 *   parameters:
 *     EventId:
 *       in: path
 *       name: eventId
 *       required: true
 *       schema:
 *         type: string
 *         format: uuid
 *       description: Event ID
 *     GuestId:
 *       in: path
 *       name: guestId
 *       required: true
 *       schema:
 *         type: string
 *         format: uuid
 *       description: Guest ID
 */

const router = Router();
const eventService = new EventService();
const guestService = new GuestService();

let wsService: WebSocketService | null = null;

export const setWebSocketService = (service: WebSocketService) => {
  wsService = service;
};

/**
 * @swagger
 * /api/events:
 *   post:
 *     summary: Create a new event
 *     tags: [Events]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateEventRequest'
 *     responses:
 *       201:
 *         description: Event created successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Event'
 *       400:
 *         description: Bad request
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post(
  "/",
  validateCreateEvent,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const event = await eventService.createEvent(req.body);
      res.status(201).json({
        success: true,
        data: event,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @swagger
 * /api/events:
 *   get:
 *     summary: Get all events
 *     tags: [Events]
 *     responses:
 *       200:
 *         description: Events retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Event'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const events = await eventService.getAllEvents();
    res.json({
      success: true,
      data: events,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /api/events/{eventId}:
 *   get:
 *     summary: Get event details with analytics
 *     tags: [Events]
 *     parameters:
 *       - $ref: '#/components/parameters/EventId'
 *     responses:
 *       200:
 *         description: Event details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/EventDetailsResponse'
 *       404:
 *         description: Event not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get(
  "/:eventId",
  validateEventId,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const event = await eventService.getEventDetails(req.params.eventId);

      if (!event) {
        return next(createError("Event not found", 404));
      }

      const analytics = await eventService.getAnalyticsData(req.params.eventId);

      res.json({
        success: true,
        data: {
          event,
          analytics,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @swagger
 * /api/events/{eventId}/complete:
 *   patch:
 *     summary: Complete event manually
 *     tags: [Events]
 *     parameters:
 *       - $ref: '#/components/parameters/EventId'
 *     responses:
 *       200:
 *         description: Event completed successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: string
 *                           format: uuid
 *                         name:
 *                           type: string
 *                         startedAt:
 *                           type: string
 *                           format: date-time
 *                         completedAt:
 *                           type: string
 *                           format: date-time
 *                         duration:
 *                           type: string
 *                         totalGuests:
 *                           type: integer
 *                         maleGuests:
 *                           type: integer
 *                         femaleGuests:
 *                           type: integer
 *       404:
 *         description: Event not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.patch(
  "/:eventId/complete",
  validateEventId,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const summary = await eventService.completeEvent(req.params.eventId);

      if (!summary) {
        return next(createError("Event not found", 404));
      }

      if (wsService) {
        await wsService.broadcastEventCompleted(req.params.eventId);
      }

      res.json({
        success: true,
        data: summary,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @swagger
 * /api/events/{eventId}/reset:
 *   post:
 *     summary: Reset all guests for an event
 *     tags: [Events]
 *     parameters:
 *       - $ref: '#/components/parameters/EventId'
 *     responses:
 *       200:
 *         description: All guests reset successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     message:
 *                       type: string
 *                       example: "All guests have been reset"
 *       404:
 *         description: Event not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post(
  "/:eventId/reset",
  validateEventId,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const success = await eventService.resetGuests(req.params.eventId);

      if (!success) {
        return next(createError("Event not found", 404));
      }

      if (wsService) {
        await wsService.broadcastGuestsReset(req.params.eventId);
      }

      res.json({
        success: true,
        message: "All guests have been reset",
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @swagger
 * /api/events/{eventId}/export:
 *   get:
 *     summary: Export event guests as CSV
 *     tags: [Events]
 *     parameters:
 *       - $ref: '#/components/parameters/EventId'
 *     responses:
 *       200:
 *         description: CSV file downloaded successfully
 *         content:
 *           text/csv:
 *             schema:
 *               type: string
 *               example: "Name,Gender,Created At\nJohn Doe,MALE,2025-10-28T09:00:00Z\nJane Doe,FEMALE,2025-10-28T09:05:00Z"
 *         headers:
 *           Content-Disposition:
 *             description: Attachment filename
 *             schema:
 *               type: string
 *               example: "attachment; filename=\"guestbook-{eventId}.csv\""
 *       404:
 *         description: Event not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get(
  "/:eventId/export",
  validateEventId,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const csv = await eventService.getEventCSV(req.params.eventId);

      if (!csv) {
        return next(createError("Event not found", 404));
      }

      res.setHeader("Content-Type", "text/csv");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="guestbook-${req.params.eventId}.csv"`
      );
      res.send(csv);
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @swagger
 * /api/events/{eventId}/guests:
 *   get:
 *     summary: Get all guests for an event
 *     tags: [Guests]
 *     parameters:
 *       - $ref: '#/components/parameters/EventId'
 *     responses:
 *       200:
 *         description: Guests retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Guest'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get(
  "/:eventId/guests",
  validateEventId,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const guests = await guestService.getGuestsByEvent(req.params.eventId);

      res.json({
        success: true,
        data: guests,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @swagger
 * /api/events/{eventId}/guests:
 *   post:
 *     summary: Add a new guest to an event
 *     tags: [Guests]
 *     parameters:
 *       - $ref: '#/components/parameters/EventId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateGuestRequest'
 *     responses:
 *       201:
 *         description: Guest added successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Guest'
 *       400:
 *         description: Bad request
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Event not found or not active
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post(
  "/:eventId/guests",
  validateEventId,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const guest = await guestService.createGuest(
        req.params.eventId,
        req.body
      );

      if (!guest) {
        return next(createError("Event not found or not active", 404));
      }

      if (wsService) {
        await wsService.broadcastGuestAdded(req.params.eventId);
      }

      res.status(201).json({
        success: true,
        data: guest,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @swagger
 * /api/events/{eventId}/guests/{guestId}:
 *   delete:
 *     summary: Delete a guest from an event
 *     tags: [Guests]
 *     parameters:
 *       - $ref: '#/components/parameters/EventId'
 *       - $ref: '#/components/parameters/GuestId'
 *     responses:
 *       200:
 *         description: Guest deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     message:
 *                       type: string
 *                       example: "Guest deleted successfully"
 *       404:
 *         description: Guest not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.delete(
  "/:eventId/guests/:guestId",
  validateEventId,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const success = await guestService.deleteGuest(
        req.params.eventId,
        req.params.guestId
      );

      if (!success) {
        return next(createError("Guest not found", 404));
      }

      if (wsService) {
        await wsService.broadcastGuestRemoved(req.params.eventId);
      }

      res.json({
        success: true,
        message: "Guest deleted successfully",
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
