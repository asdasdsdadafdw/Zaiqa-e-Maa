import { pgTable, text, serial, integer, boolean, timestamp, jsonb, varchar, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations, sql } from "drizzle-orm";

// Merged Users table (Auth + App)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`), // Matches Replit Auth
  username: text("username").unique(),
  email: text("email").unique(),
  role: text("role", { enum: ["customer", "mother", "admin"] }).default("customer").notNull(),
  
  // Auth fields
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  
  // App specific fields
  name: text("name"), // Display name
  phone: text("phone"),
  address: text("address"),
  isVerified: boolean("is_verified").default(false), // For mothers
  bio: text("bio"), // For mothers
  cnic: text("cnic"), // For verification
  
  // Discount tracking
  hasUsedFirstMealDiscount: boolean("has_used_first_meal_discount").default(false),

  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Session storage table (Mandatory for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)]
);

export const meals = pgTable("meals", {
  id: serial("id").primaryKey(),
  motherId: varchar("mother_id").notNull(), // Changed to varchar to match user.id
  name: text("name").notNull(),
  description: text("description").notNull(),
  price: integer("price").notNull(),
  maxDailyQuantity: integer("max_daily_quantity").default(10),
  isActive: boolean("is_active").default(true),
  mealTime: text("meal_time"), // lunch, dinner
  imageUrl: text("image_url"),
  allowRoti: boolean("allow_roti").default(false),
  rotiPrice: integer("roti_price").default(0),
  maxRotis: integer("max_rotis").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const subscriptions = pgTable("subscriptions", {
  id: serial("id").primaryKey(),
  motherId: varchar("mother_id").notNull(), // Changed to varchar
  name: text("name").notNull(),
  type: text("type", { enum: ["fixed", "general"] }).notNull(),
  price: integer("price").notNull(),
  description: text("description").notNull(), // Weekly menu details
  rules: text("rules"), // Cancellation policy etc
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  customerId: varchar("customer_id").notNull(), // Changed to varchar
  motherId: varchar("mother_id").notNull(), // Changed to varchar
  totalPrice: integer("total_price").notNull(),
  status: text("status", { enum: ["pending", "accepted", "rejected", "cooking", "ready", "delivered", "cancelled"] }).default("pending").notNull(),
  deliveryMethod: text("delivery_method").notNull(), // bykea, indrive, self, etc
  paymentMethod: text("payment_method").notNull(), // cod, easypaisa, etc
  isSubscriptionOrder: boolean("is_subscription_order").default(false),
  subscriptionId: integer("subscription_id"),
  deliveryAddress: text("delivery_address").notNull(),
  items: jsonb("items").notNull(), // Array of { mealId, quantity, rotis }
  createdAt: timestamp("created_at").defaultNow(),
});

export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull(),
  customerId: varchar("customer_id").notNull(), // Changed to varchar
  motherId: varchar("mother_id").notNull(), // Changed to varchar
  rating: integer("rating").notNull(), // 1-5
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  meals: many(meals),
  subscriptions: many(subscriptions),
  ordersAsCustomer: many(orders, { relationName: "customerOrders" }),
  ordersAsMother: many(orders, { relationName: "motherOrders" }),
  reviewsAsCustomer: many(reviews, { relationName: "customerReviews" }),
  reviewsAsMother: many(reviews, { relationName: "motherReviews" }),
}));

export const mealsRelations = relations(meals, ({ one }) => ({
  mother: one(users, {
    fields: [meals.motherId],
    references: [users.id],
  }),
}));

export const subscriptionsRelations = relations(subscriptions, ({ one }) => ({
  mother: one(users, {
    fields: [subscriptions.motherId],
    references: [users.id],
    relationName: "motherSubs"
  }),
}));

export const ordersRelations = relations(orders, ({ one }) => ({
  customer: one(users, {
    fields: [orders.customerId],
    references: [users.id],
    relationName: "customerOrders",
  }),
  mother: one(users, {
    fields: [orders.motherId],
    references: [users.id],
    relationName: "motherOrders",
  }),
  subscription: one(subscriptions, {
    fields: [orders.subscriptionId],
    references: [subscriptions.id],
  }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  order: one(orders, {
    fields: [reviews.orderId],
    references: [orders.id],
  }),
  customer: one(users, {
    fields: [reviews.customerId],
    references: [users.id],
    relationName: "customerReviews",
  }),
  mother: one(users, {
    fields: [reviews.motherId],
    references: [users.id],
    relationName: "motherReviews",
  }),
}));

// Schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, updatedAt: true });
export const insertMealSchema = createInsertSchema(meals).omit({ id: true, createdAt: true });
export const insertSubscriptionSchema = createInsertSchema(subscriptions).omit({ id: true, createdAt: true });
export const insertOrderSchema = createInsertSchema(orders).omit({ id: true, createdAt: true, status: true });
export const insertReviewSchema = createInsertSchema(reviews).omit({ id: true, createdAt: true });

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Meal = typeof meals.$inferSelect;
export type InsertMeal = z.infer<typeof insertMealSchema>;
export type Subscription = typeof subscriptions.$inferSelect;
export type InsertSubscription = z.infer<typeof insertSubscriptionSchema>;
export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Review = typeof reviews.$inferSelect;
export type InsertReview = z.infer<typeof insertReviewSchema>;

export type CreateOrderRequest = InsertOrder;
export type UpdateOrderRequest = Partial<InsertOrder> & { status?: string };
export type UpsertUser = InsertUser; // Alias for auth
