import client from "@/api/client";
import type {
    GetEventsParams,
    GetEventsResponse,
    CreateEventRequest,
    CreateEventResponse,
    UpdateEventRequest,
    UpdateEventResponse,
    UpdateSeriesRequest,
} from "@/types/calendar";

// GET /api/calendar/events
export async function getCalendarEvents(
    params?: GetEventsParams,
): Promise<GetEventsResponse> {
    const { data } = await client.get<GetEventsResponse>("/calendar/events", {
        params,
    });
    return data;
}

// POST /api/calendar/events
export async function createCalendarEvent(
    body: CreateEventRequest,
): Promise<CreateEventResponse> {
    const { data } = await client.post<CreateEventResponse>(
        "/calendar/events",
        body,
    );
    return data;
}

// POST /api/calendar/events/import
export async function importIcsFile(file: File): Promise<CreateEventResponse[]> {
    const form = new FormData();
    form.append("file", file);
    const { data } = await client.post<CreateEventResponse[]>(
        "/calendar/events/import",
        form,
    );
    return data;
}

// PUT /api/calendar/events/:id
export async function updateCalendarEvent(
    id: number,
    body: UpdateEventRequest,
): Promise<UpdateEventResponse> {
    const { data } = await client.put<UpdateEventResponse>(
        `/calendar/events/${id}`,
        body,
    );
    return data;
}

// PUT /api/calendar/events/:id/series
export async function updateCalendarSeries(
    id: number,
    body: UpdateSeriesRequest,
): Promise<UpdateEventResponse> {
    const { data } = await client.put<UpdateEventResponse>(
        `/calendar/events/${id}/series`,
        body,
    );
    return data;
}

//  DELETE /api/calendar/events/:id
export async function deleteCalendarEvent(id: number): Promise<void> {
    await client.delete(`/calendar/events/${id}`);
}

//  DELETE /api/calendar/events/:id/series
export async function deleteCalendarSeries(id: number): Promise<void> {
    await client.delete(`/calendar/events/${id}/series`);
}