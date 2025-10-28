export enum EventStatus {
  ACTIVE = "ACTIVE",
  COMPLETED = "COMPLETED",
}

export enum Gender {
  MALE = "MALE",
  FEMALE = "FEMALE",
}

export interface CreateEventRequest {
  name: string;
}

export interface CreateEventResponse {
  id: string;
  name: string;
  startedAt: Date;
  status: EventStatus;
}

export interface EventDetailsResponse {
  id: string;
  name: string;
  startedAt: Date;
  completedAt?: Date;
  status: EventStatus;
  totalGuests: number;
  maleGuests: number;
  femaleGuests: number;
  guests: GuestResponse[];
}

export interface GuestResponse {
  id: string;
  name: string;
  gender: Gender;
  createdAt: Date;
}

export interface CreateGuestRequest {
  name: string;
  gender: Gender;
}

export interface AnalyticsData {
  total: number;
  male: number;
  female: number;
  hourly: HourlyAnalytics[];
  status: EventStatus;
}

export interface HourlyAnalytics {
  hour: string;
  count: number;
}

export interface EventSummaryResponse {
  id: string;
  name: string;
  startedAt: Date;
  completedAt: Date;
  duration: string;
  totalGuests: number;
  maleGuests: number;
  femaleGuests: number;
}

export interface WebSocketMessage {
  type: "guest_added" | "guest_removed" | "event_completed" | "guests_reset";
  data: AnalyticsData;
}
