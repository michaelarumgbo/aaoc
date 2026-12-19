const PLATFORMS = { meet: "Google Meet", zoom: "Zoom", skype: "Skype" };

const formatDate = (d) => {
  const iso =
    d instanceof Date ? d.toISOString().slice(0, 10) : String(d).slice(0, 10);
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
};
const formatTime = (t) => {
  const [h, m] = String(t).split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"} (WAT)`;
};

const escapeHtml = (s = "") =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );

export const bookingEmail = ({
  firstname,
  service,
  booking_date,
  booking_time,
  platform,
}) => {
  const name = escapeHtml(firstname || "there");
  const svc = escapeHtml(service);
  const date = formatDate(booking_date);
  const time = formatTime(booking_time);
  const where = PLATFORMS[platform] || escapeHtml(platform);

  const subject = `Your AACO booking: ${service}, ${date}`;

  const text = [
    `Hi ${firstname || "there"},`,
    "",
    "We've received your booking. Here are the details:",
    "",
    `  Service:  ${service}`,
    `  Date:     ${date}`,
    `  Time:     ${time}`,
    `  Meeting:  ${PLATFORMS[platform] || platform}`,
    "",
    "If anything changes, we'll contact you at this email address.",
    "If you didn't make this booking, you can ignore this email.",
    "",
    "AACO",
  ].join("\n");

  const row = (label, value) => `
    <tr>
      <td style="padding:12px 0;border-bottom:1px solid #D6D1C0;font-family:'Courier New',Courier,monospace;font-size:11px;letter-spacing:1.4px;text-transform:uppercase;color:#6B6558;width:110px;vertical-align:top;">${label}</td>
      <td style="padding:12px 0;border-bottom:1px solid #D6D1C0;font-family:Arial,Helvetica,sans-serif;font-size:15px;font-weight:bold;color:#101E2B;">${value}</td>
    </tr>`;

  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(subject)}</title>
    </head>
    <body style="margin:0;padding:0;background-color:#EFEDE5;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:#EFEDE5;">
        ${svc} on ${date} at ${time}.
    </div>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#EFEDE5;padding:32px 16px;">
        <tr>
        <td align="center">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background-color:#FBFAF6;border:1px solid #D6D1C0;">

            <tr>
                <td style="background-color:#101E2B;padding:22px 32px;border-bottom:3px solid #A9834B;">
                <span style="font-family:Georgia,'Times New Roman',serif;font-size:22px;font-weight:bold;letter-spacing:0.5px;color:#EFEDE5;">AACO - ARUMGBO, ARUMGBO & CO</span>
                </td>
            </tr>

            <tr>
                <td style="padding:36px 32px 8px 32px;font-family:Arial,Helvetica,sans-serif;color:#1B1B18;">
                <h1 style="margin:0 0 14px 0;font-family:Georgia,'Times New Roman',serif;font-size:24px;line-height:1.25;color:#101E2B;">Booking received</h1>
                <p style="margin:0 0 8px 0;font-size:15px;line-height:1.6;">Hi ${name},</p>
                <p style="margin:0 0 20px 0;font-size:15px;line-height:1.6;color:#6B6558;">
                    Thanks for booking with AACO - ARUMGBO, ARUMGBO & CO. Here are the details of your consultation.
                </p>
                </td>
            </tr>

            <tr>
                <td style="padding:0 32px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #D6D1C0;">
                    ${row("Service", svc)}
                    ${row("Date", date)}
                    ${row("Time", time)}
                    ${row("Meeting", where)}
                </table>
                </td>
            </tr>

            <tr>
                <td style="padding:24px 32px 36px 32px;font-family:Arial,Helvetica,sans-serif;">
                <p style="margin:0 0 10px 0;font-size:14px;line-height:1.6;color:#1B1B18;">
                    If anything changes, we'll contact you at this email address.
                </p>
                <p style="margin:0;font-size:13px;line-height:1.6;color:#6B6558;">
                    Didn't make this booking? You can safely ignore this email.
                </p>
                </td>
            </tr>

            <tr>
                <td style="background-color:#101E2B;padding:16px 32px;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#EFEDE5;text-align:center;">
                &copy; ${new Date().getFullYear()} AACO - ARUMGBO, ARUMGBO & CO. All rights reserved..
                </td>
            </tr>
            </table>
        </td>
        </tr>
    </table>
    </body>
    </html>`;

  return { subject, html, text };
};
