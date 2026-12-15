import "dotenv/config";

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing env variable: ${name}`);
  return value;
}

export const keys = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: Number(process.env.PORT ?? 4000),
  clientUrl: process.env.CLIENT_URL ?? "http://localhost:3000",

  supabaseUrl: required("SUPABASE_URL"),
  supabaseServiceKey: required("SUPABASE_SERVICE_ROLE_KEY"),

  memcachier: {
    servers: process.env.MEMCACHIER_SERVERS ?? "",
    username: process.env.MEMCACHIER_USERNAME ?? "",
    password: process.env.MEMCACHIER_PASSWORD ?? "",
  },

  brevo: {
    apiKey: process.env.BREVO_API_KEY ?? "",
    sender: process.env.EMAIL_SENDER ?? "",
    senderName: process.env.EMAIL_SENDER_NAME ?? "Babs Digitals",
    inbox: process.env.CONTACT_INBOX ?? "",
  },

  adminToken: process.env.ADMIN_TOKEN ?? "",
  adminPassword: process.env.ADMIN_PASSWORD ?? "",
};
