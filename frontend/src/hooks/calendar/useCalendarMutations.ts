import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
    createCalendarEvent,
    updateCalendarEvent,
    updateCalendarSeries,
    deleteCalendarEvent,
    deleteCalendarSeries,
    importIcsFile,
} from "@/api/calendar/calendarApi";
import { calendarKeys } from "./useCalendarEvents";
import type {
    CreateEventRequest,
    UpdateEventRequest,
    UpdateSeriesRequest,
} from "@/types/calendar";

function useInvalidateCalendar() {
    const queryClient = useQueryClient();
    return () => queryClient.invalidateQueries({ queryKey: calendarKeys.all });
}

export function useCreateEvent() {
    const invalidate = useInvalidateCalendar();
    return useMutation({
        mutationFn: (body: CreateEventRequest) => createCalendarEvent(body),
        onSuccess: invalidate,
    });
}

export function useUpdateEvent() {
    const invalidate = useInvalidateCalendar();
    return useMutation({
        mutationFn: ({ id, body }: { id: number; body: UpdateEventRequest }) =>
            updateCalendarEvent(id, body),
        onSuccess: invalidate,
    });
}

export function useUpdateSeries() {
    const invalidate = useInvalidateCalendar();
    return useMutation({
        mutationFn: ({ id, body }: { id: number; body: UpdateSeriesRequest }) =>
            updateCalendarSeries(id, body),
        onSuccess: invalidate,
    });
}

export function useDeleteEvent() {
    const invalidate = useInvalidateCalendar();
    return useMutation({
        mutationFn: (id: number) => deleteCalendarEvent(id),
        onSuccess: invalidate,
    });
}

export function useDeleteSeries() {
    const invalidate = useInvalidateCalendar();
    return useMutation({
        mutationFn: (id: number) => deleteCalendarSeries(id),
        onSuccess: invalidate,
    });
}

export function useImportIcs() {
    const invalidate = useInvalidateCalendar();
    return useMutation({
        mutationFn: (file: File) => importIcsFile(file),
        onSuccess: invalidate,
    });
}