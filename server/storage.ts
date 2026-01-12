import { db } from "./db";
import {
  users, meals, subscriptions, orders, reviews,
  type User, type InsertUser,
  type Meal, type InsertMeal,
  type Subscription, type InsertSubscription,
  type Order, type InsertOrder,
  type Review, type InsertReview,
  type UpdateOrderRequest
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, updates: Partial<InsertUser>): Promise<User>;
  getMothers(): Promise<User[]>;

  // Meals
  getMeals(motherId?: number): Promise<Meal[]>;
  getMeal(id: number): Promise<Meal | undefined>;
  createMeal(meal: InsertMeal): Promise<Meal>;
  updateMeal(id: number, updates: Partial<InsertMeal>): Promise<Meal>;
  deleteMeal(id: number): Promise<void>;

  // Subscriptions
  getSubscriptions(motherId?: number): Promise<Subscription[]>;
  getSubscription(id: number): Promise<Subscription | undefined>;
  createSubscription(sub: InsertSubscription): Promise<Subscription>;
  updateSubscription(id: number, updates: Partial<InsertSubscription>): Promise<Subscription>;
  deleteSubscription(id: number): Promise<void>;

  // Orders
  getOrders(userId: number, role: "customer" | "mother"): Promise<Order[]>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrder(id: number, updates: UpdateOrderRequest): Promise<Order>;

  // Reviews
  getReviews(motherId?: number): Promise<Review[]>;
  createReview(review: InsertReview): Promise<Review>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User> {
    const [user] = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return user;
  }

  async getMothers(): Promise<User[]> {
    return await db.select().from(users).where(eq(users.role, "mother"));
  }

  // Meals
  async getMeals(motherId?: number): Promise<Meal[]> {
    if (motherId) {
      return await db.select().from(meals).where(eq(meals.motherId, motherId));
    }
    return await db.select().from(meals);
  }

  async getMeal(id: number): Promise<Meal | undefined> {
    const [meal] = await db.select().from(meals).where(eq(meals.id, id));
    return meal;
  }

  async createMeal(insertMeal: InsertMeal): Promise<Meal> {
    const [meal] = await db.insert(meals).values(insertMeal).returning();
    return meal;
  }

  async updateMeal(id: number, updates: Partial<InsertMeal>): Promise<Meal> {
    const [meal] = await db.update(meals).set(updates).where(eq(meals.id, id)).returning();
    return meal;
  }

  async deleteMeal(id: number): Promise<void> {
    await db.delete(meals).where(eq(meals.id, id));
  }

  // Subscriptions
  async getSubscriptions(motherId?: number): Promise<Subscription[]> {
    if (motherId) {
      return await db.select().from(subscriptions).where(eq(subscriptions.motherId, motherId));
    }
    return await db.select().from(subscriptions);
  }

  async getSubscription(id: number): Promise<Subscription | undefined> {
    const [sub] = await db.select().from(subscriptions).where(eq(subscriptions.id, id));
    return sub;
  }

  async createSubscription(insertSub: InsertSubscription): Promise<Subscription> {
    const [sub] = await db.insert(subscriptions).values(insertSub).returning();
    return sub;
  }

  async updateSubscription(id: number, updates: Partial<InsertSubscription>): Promise<Subscription> {
    const [sub] = await db.update(subscriptions).set(updates).where(eq(subscriptions.id, id)).returning();
    return sub;
  }

  async deleteSubscription(id: number): Promise<void> {
    await db.delete(subscriptions).where(eq(subscriptions.id, id));
  }

  // Orders
  async getOrders(userId: number, role: "customer" | "mother"): Promise<Order[]> {
    if (role === "customer") {
      return await db.select().from(orders).where(eq(orders.customerId, userId)).orderBy(desc(orders.createdAt));
    } else {
      return await db.select().from(orders).where(eq(orders.motherId, userId)).orderBy(desc(orders.createdAt));
    }
  }

  async createOrder(insertOrder: InsertOrder): Promise<Order> {
    const [order] = await db.insert(orders).values(insertOrder).returning();
    return order;
  }

  async updateOrder(id: number, updates: UpdateOrderRequest): Promise<Order> {
    const [order] = await db.update(orders).set(updates).where(eq(orders.id, id)).returning();
    return order;
  }

  // Reviews
  async getReviews(motherId?: number): Promise<Review[]> {
    if (motherId) {
      return await db.select().from(reviews).where(eq(reviews.motherId, motherId));
    }
    return await db.select().from(reviews);
  }

  async createReview(insertReview: InsertReview): Promise<Review> {
    const [review] = await db.insert(reviews).values(insertReview).returning();
    return review;
  }
}

export const storage = new DatabaseStorage();
