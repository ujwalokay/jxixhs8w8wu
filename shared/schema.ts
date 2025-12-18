import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, boolean, integer, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

// Events table
export const events = pgTable("events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  name: text("name").notNull(),
  description: text("description"),
  date: text("date"),
  location: text("location"),
  slug: text("slug").notNull().unique(),
  isPublished: boolean("is_published").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Website elements for drag-drop builder
export const websiteElementSchema = z.object({
  id: z.string(),
  type: z.enum(["navbar", "hero", "section", "text", "button", "image", "form", "footer", "spacer"]),
  content: z.record(z.any()).optional(),
  styles: z.record(z.any()).optional(),
  order: z.number(),
});

export type WebsiteElement = z.infer<typeof websiteElementSchema>;

// Websites table - stores the website configuration
export const websites = pgTable("websites", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  eventId: varchar("event_id").references(() => events.id).notNull(),
  elements: jsonb("elements").$type<WebsiteElement[]>().default([]),
  theme: jsonb("theme").$type<{
    primaryColor: string;
    secondaryColor: string;
    fontFamily: string;
    backgroundColor: string;
  }>().default({
    primaryColor: "#7c3aed",
    secondaryColor: "#ec4899",
    fontFamily: "Inter",
    backgroundColor: "#ffffff",
  }),
});

// Form fields schema
export const formFieldSchema = z.object({
  id: z.string(),
  type: z.enum(["text", "email", "phone", "textarea", "dropdown", "checkbox", "radio", "date"]),
  label: z.string(),
  placeholder: z.string().optional(),
  required: z.boolean().default(false),
  options: z.array(z.string()).optional(),
  order: z.number(),
});

export type FormField = z.infer<typeof formFieldSchema>;

// Forms table
export const forms = pgTable("forms", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  eventId: varchar("event_id").references(() => events.id).notNull(),
  name: text("name").notNull(),
  description: text("description"),
  fields: jsonb("fields").$type<FormField[]>().default([]),
  isActive: boolean("is_active").default(true),
});

// Form submissions table
export const submissions = pgTable("submissions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  formId: varchar("form_id").references(() => forms.id).notNull(),
  eventId: varchar("event_id").references(() => events.id).notNull(),
  data: jsonb("data").$type<Record<string, any>>().notNull(),
  submittedAt: timestamp("submitted_at").defaultNow(),
});

// Tickets table
export const tickets = pgTable("tickets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  eventId: varchar("event_id").references(() => events.id).notNull(),
  submissionId: varchar("submission_id").references(() => submissions.id),
  attendeeName: text("attendee_name").notNull(),
  attendeeEmail: text("attendee_email").notNull(),
  ticketCode: text("ticket_code").notNull().unique(),
  status: text("status").notNull().default("pending"), // pending, checked_in, cancelled
  checkedInAt: timestamp("checked_in_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  events: many(events),
}));

export const eventsRelations = relations(events, ({ one, many }) => ({
  user: one(users, {
    fields: [events.userId],
    references: [users.id],
  }),
  website: one(websites),
  forms: many(forms),
  submissions: many(submissions),
  tickets: many(tickets),
}));

export const websitesRelations = relations(websites, ({ one }) => ({
  event: one(events, {
    fields: [websites.eventId],
    references: [events.id],
  }),
}));

export const formsRelations = relations(forms, ({ one, many }) => ({
  event: one(events, {
    fields: [forms.eventId],
    references: [events.id],
  }),
  submissions: many(submissions),
}));

export const submissionsRelations = relations(submissions, ({ one }) => ({
  form: one(forms, {
    fields: [submissions.formId],
    references: [forms.id],
  }),
  event: one(events, {
    fields: [submissions.eventId],
    references: [events.id],
  }),
  ticket: one(tickets),
}));

export const ticketsRelations = relations(tickets, ({ one }) => ({
  event: one(events, {
    fields: [tickets.eventId],
    references: [events.id],
  }),
  submission: one(submissions, {
    fields: [tickets.submissionId],
    references: [submissions.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertEventSchema = createInsertSchema(events).omit({
  id: true,
  createdAt: true,
});

export const insertWebsiteSchema = createInsertSchema(websites).omit({
  id: true,
});

export const insertFormSchema = createInsertSchema(forms).omit({
  id: true,
});

export const insertSubmissionSchema = createInsertSchema(submissions).omit({
  id: true,
  submittedAt: true,
});

export const insertTicketSchema = createInsertSchema(tickets).omit({
  id: true,
  createdAt: true,
  checkedInAt: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertEvent = z.infer<typeof insertEventSchema>;
export type Event = typeof events.$inferSelect;

export type InsertWebsite = z.infer<typeof insertWebsiteSchema>;
export type Website = typeof websites.$inferSelect;

export type InsertForm = z.infer<typeof insertFormSchema>;
export type Form = typeof forms.$inferSelect;

export type InsertSubmission = z.infer<typeof insertSubmissionSchema>;
export type Submission = typeof submissions.$inferSelect;

export type InsertTicket = z.infer<typeof insertTicketSchema>;
export type Ticket = typeof tickets.$inferSelect;
