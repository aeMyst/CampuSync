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

export async function getCalendarEvents(
    params?: GetEventsParams,
): Promise<GetEventsResponse> {
    const { data } = await client.get<GetEventsResponse>("/calendar/events", {
        params,
    });
    return data;
}

export async function createCalendarEvent(
    body: CreateEventRequest,
): Promise<CreateEventResponse> {
    const { data } = await client.post<CreateEventResponse>(
        "/calendar/events",
        body,
    );
    return data;
}

export async function importIcsFile(file: File): Promise<CreateEventResponse[]> {
    const form = new FormData();
    form.append("file", file);
    const { data } = await client.post<CreateEventResponse[]>(
        "/calendar/events/import",
        form,
    );
    return data;
}

export async function updateCalendarEvent(
    id: string,
    body: UpdateEventRequest,
): Promise<UpdateEventResponse> {
    const { data } = await client.put<UpdateEventResponse>(
        `/calendar/events/${id}`,
        body,
    );
    return data;
}

export async function updateCalendarSeries(
    id: string,
    body: UpdateSeriesRequest,
): Promise<UpdateEventResponse> {
    const { data } = await client.put<UpdateEventResponse>(
        `/calendar/events/${id}/series`,
        body,
    );
    return data;
}

export async function deleteCalendarEvent(id: string): Promise<void> {
    await client.delete(`/calendar/events/${id}`);
}

export async function deleteCalendarSeries(id: string): Promise<void> {
    await client.delete(`/calendar/events/${id}/series`);
}