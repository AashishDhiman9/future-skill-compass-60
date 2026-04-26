import emailjs from "@emailjs/browser";

type BookingConfirmationEmailParams = {
  toEmail: string;
  studentName: string;
  mentorName: string;
  sessionDate: string;
  sessionTime: string;
  meetLink: string;
};

const EMAILJS_SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const EMAILJS_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
const EMAILJS_PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

export const isEmailJsConfigured = () =>
  Boolean(EMAILJS_SERVICE_ID && EMAILJS_TEMPLATE_ID && EMAILJS_PUBLIC_KEY);

export const sendBookingConfirmationEmail = async ({
  toEmail,
  studentName,
  mentorName,
  sessionDate,
  sessionTime,
  meetLink,
}: BookingConfirmationEmailParams) => {
  if (!isEmailJsConfigured()) {
    return { sent: false as const, reason: "missing_config" as const };
  }

  await emailjs.send(
    EMAILJS_SERVICE_ID,
    EMAILJS_TEMPLATE_ID,
    {
      to_email: toEmail,
      student_name: studentName,
      mentor_name: mentorName,
      session_date: sessionDate,
      session_time: sessionTime,
      meet_link: meetLink,
    },
    {
      publicKey: EMAILJS_PUBLIC_KEY,
    },
  );

  return { sent: true as const };
};
