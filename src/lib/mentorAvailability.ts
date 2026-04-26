import { addDays, format } from "date-fns";

export const predefinedTimeSlots = ["10:00 AM", "2:00 PM", "6:00 PM"];

export type MentorAvailabilityDay = {
  date: string;
  label: string;
  slots: string[];
};

export const getMentorAvailability = (daysToShow = 3): MentorAvailabilityDay[] =>
  Array.from({ length: daysToShow }, (_, index) => {
    const date = addDays(new Date(), index);

    return {
      date: format(date, "yyyy-MM-dd"),
      label: format(date, "EEE, MMM d"),
      slots: predefinedTimeSlots,
    };
  });
