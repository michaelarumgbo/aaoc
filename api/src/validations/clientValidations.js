import z, { email } from "zod";

export const createConsultationSchema = z.object({
  firstname: z
    .string("Firstname is required")
    .trim()
    .min(2, "firstname must be at least 2 char long")
    .max(50, "firstname should be less than 50 char long"),
  lastname: z
    .string("Lastname is required")
    .trim()
    .min(2, "lastname must be at least 2 char long")
    .max(50, "lastname should be less than 50 char long"),
  email: z
    .string("Email is required")
    .trim()
    .email("Invalid email address")
    .max(255, "Email must be less than 255 characters"),
  service: z.enum(
    [
      "Company Registration",
      "Business Name Registration",
      "Foundation / NGO Registration",
      "Club Registration",
      "Association Registration",
      "Tax Clearance Certificate",
      "Tax Clearance Registration",
      "TIN Application",
      "Filing of Annual Returns",
      "Other CAC Filing",
      "General Legal Services",
      "Real Estate Consultancy",
      "Property Management",
      "Realtor",
      "Oil and Gas Law",
      "Entertainment Law",
      "Family Law",
      "Property Law",
      "Criminal/Civil Law",
      "Election Petition",
      "Immigration Law",
      "Commercial Law",
      "NDPC Registration (Nigeria Data Protection Commission)",
      "SCUML Registration (Special Control Unit Against Money Laundering)",
      "Trademark Registration",
      "NSITF (Nigeria Social Insurance Trust Fund)",
      "ITF (Industrial Training Fund)",
      "PENCOM (National Pension Commission)",
    ],
    "Service is required",
  ),
});

export const createBookingSchema = z.object({
  firstname: z
    .string("Firstname is required")
    .trim()
    .min(2, "firstname must be at least 2 char long")
    .max(50, "firstname should be less than 50 char long"),
  lastname: z
    .string("Lastname is required")
    .trim()
    .min(2, "lastname must be at least 2 char long")
    .max(50, "lastname should be less than 50 char long"),
  email: z
    .string("Email is required")
    .trim()
    .email("Invalid email address")
    .max(255, "Email must be less than 255 characters"),
  service: z.enum(
    [
      "Company Registration",
      "Business Name Registration",
      "Foundation / NGO Registration",
      "Club Registration",
      "Association Registration",
      "Tax Clearance Certificate",
      "Tax Clearance Registration",
      "TIN Application",
      "Filing of Annual Returns",
      "Other CAC Filing",
      "General Legal Services",
      "Real Estate Consultancy",
      "Property Management",
      "Realtor",
      "Oil and Gas Law",
      "Entertainment Law",
      "Family Law",
      "Property Law",
      "Criminal/Civil Law",
      "Election Petition",
      "Immigration Law",
      "Commercial Law",
      "NDPC Registration (Nigeria Data Protection Commission)",
      "SCUML Registration (Special Control Unit Against Money Laundering)",
      "Trademark Registration",
      "NSITF (Nigeria Social Insurance Trust Fund)",
      "ITF (Industrial Training Fund)",
      "PENCOM (National Pension Commission)",
    ],
    "Service is required for booking",
  ),
  booking_date: z.iso.date().refine(
    (date) =>
      date >
      new Date().toLocaleDateString("en-CA", {
        timeZone: "Africa/Lagos",
      }),
    "Booking date must be in the future",
  ),
  booking_time: z.iso
    .time()
    .refine(
      (time) => time >= "08:00" && time <= "16:00",
      "Booking time must be between 08:00 AM and 05:00 PM",
    ),
  platform: z.enum(["meet", "zoom", "skype"], "Platform is required"),
});
