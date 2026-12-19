import "dotenv/config";
import { Resend } from "resend";

import { bookingEmail } from "../utils/emailTemplate.js";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendBookingMail({
  firstname,
  service,
  booking_date,
  booking_time,
  platform,
  clientEmail,
}) {
  const { subject, text, html } = bookingEmail({
    firstname,
    service,
    booking_date,
    booking_time,
    platform,
  });

  const { data, error } = await resend.emails.send({
    from: "onboarding@resend.dev",
    to: clientEmail,
    subject: subject,
    html: html,
    text: text,
  });

  if (error) {
    // console.error("Error sending email:", error);
    throw new Error(error.message);
  }

  return data;
}
