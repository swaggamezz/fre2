export const featureFlags = {
  captchaEnabled: process.env.CAPTCHA_ENABLED === "true",
  googleCalendarEnabled: process.env.GOOGLE_CALENDAR_ENABLED === "true"
};
