import 'dotenv/config';


export const PORT = process.env.PORT || 3000
export const node_env = process.env.NODE_ENV || "development"
export const slotGenerationDates = Number(process.env.SLOT_GENERATION_DAYS) || 30

export const TEMPORAL_ADDRESS = process.env.TEMPORAL_ADDRESS || 'localhost:7233'
export const TEMPORAL_NAMESPACE = process.env.TEMPORAL_NAMESPACE || 'default'
export const TEMPORAL_TASK_QUEUE = process.env.TEMPORAL_TASK_QUEUE || 'calendly-task';

export const SMTP_HOST = process.env.SMTP_HOST || 'localhost'
export const SMTP_PORT = process.env.SMTP_PORT || 1025
export const SMTP_USER = process.env.SMTP_USER || ''
export const SMTP_PASS = process.env.SMTP_PASS || ''
export const EMAIL_FROM = process.env.EMAIL_FROM || "Calendly <akhilreddygundla@example.com>"

export const GOOGLE_CALENDER_CLIENT_ID = process.env.GOOGLE_CALENDER_CLIENT_ID || '';
export const GOOGLE_CALENDER_CLIENT_SCERET = process.env.GOOGLE_CALENDER_CLIENT_SCERET || '';
export const GOOGLE_CALENDER_CLIENT_REDIRECT_URI = process.env.GOOGLE_CALENDER_CLIENT_REDIRECT_URI || '';