export interface CalendarEvent {
    eventId: string;
    calendarId: string;
    title: string;
    location?: string;
    description?: string;
    startAt: string;
    endAt: string;
    color?: string;
    isRecurring: boolean;
    recurrenceGroupId?: string | null;
}

export interface GetEventsParams {
    start?: string;
    end?: string;
}

export interface CreateEventRequest {
    title: string;
    location?: string;
    description?: string;
    startAt: string;
    endAt: string;
    color?: string;
    isRecurring?: boolean;
    rrule?: string;
}

export interface UpdateEventRequest {
    title?: string;
    location?: string;
    description?: string;
    startAt?: string;
    endAt?: string;
    color?: string;
}

export type UpdateSeriesRequest = UpdateEventRequest;

export type GetEventsResponse = CalendarEvent[];
export type CreateEventResponse = CalendarEvent;
export type UpdateEventResponse = CalendarEvent;