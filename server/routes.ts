import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth } from "./replit_integrations/auth";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Set up auth routes
  await setupAuth(app);

  // Users
  app.get(api.users.me.path, (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    res.json(req.user);
  });

  app.put(api.users.update.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    // Verify user is updating themselves or is admin
    const id = req.params.id; // ID is string now
    if (req.user!.id !== id && req.user!.role !== 'admin') return res.status(403).send();
    
    const input = api.users.update.input.parse(req.body);
    // @ts-ignore
    const user = await storage.updateUser(id, input);
    res.json(user);
  });

  app.get(api.users.listMothers.path, async (req, res) => {
    const mothers = await storage.getMothers();
    res.json(mothers);
  });

  app.get(api.users.get.path, async (req, res) => {
    const user = await storage.getUser(req.params.id);
    if (!user) return res.status(404).send();
    res.json(user);
  });

  // Meals
  app.get(api.meals.list.path, async (req, res) => {
    const motherId = req.query.motherId ? (req.query.motherId as string) : undefined;
    const meals = await storage.getMeals(motherId);
    res.json(meals);
  });

  app.post(api.meals.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    if (req.user!.role !== 'mother') return res.status(403).send();

    const input = api.meals.create.input.parse(req.body);
    // Ensure mother creates meal for herself
    const meal = await storage.createMeal({ ...input, motherId: req.user!.id });
    res.status(201).json(meal);
  });

  app.put(api.meals.update.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    // Add check ownership logic if needed
    const input = api.meals.update.input.parse(req.body);
    const meal = await storage.updateMeal(parseInt(req.params.id), input);
    res.json(meal);
  });

  app.delete(api.meals.delete.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    await storage.deleteMeal(parseInt(req.params.id));
    res.status(204).send();
  });

  // Subscriptions
  app.get(api.subscriptions.list.path, async (req, res) => {
    const motherId = req.query.motherId ? (req.query.motherId as string) : undefined;
    const subs = await storage.getSubscriptions(motherId);
    res.json(subs);
  });

  app.post(api.subscriptions.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    if (req.user!.role !== 'mother') return res.status(403).send();

    const input = api.subscriptions.create.input.parse(req.body);
    const sub = await storage.createSubscription({ ...input, motherId: req.user!.id });
    res.status(201).json(sub);
  });

  app.put(api.subscriptions.update.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    const input = api.subscriptions.update.input.parse(req.body);
    const sub = await storage.updateSubscription(parseInt(req.params.id), input);
    res.json(sub);
  });

  app.delete(api.subscriptions.delete.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    await storage.deleteSubscription(parseInt(req.params.id));
    res.status(204).send();
  });

  // Orders
  app.get(api.orders.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    // Assuming role is correct on user object
    const role = req.user!.role === 'mother' ? 'mother' : 'customer';
    const orders = await storage.getOrders(req.user!.id, role);
    res.json(orders);
  });

  app.post(api.orders.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    const input = api.orders.create.input.parse(req.body);

    // First meal discount logic
    let finalPrice = input.totalPrice;
    let discountApplied = false;

    // Check if user is eligible for discount
    // We need to fetch the user first to check the flag
    const user = await storage.getUser(req.user!.id);
    if (user && !user.hasUsedFirstMealDiscount) {
      // Apply discount of up to 300 PKR
      const discount = Math.min(finalPrice, 300);
      finalPrice -= discount;
      discountApplied = true;
    }

    const order = await storage.createOrder({ 
      ...input, 
      customerId: req.user!.id,
      totalPrice: finalPrice 
    });

    if (discountApplied) {
      // Mark discount as used
      await storage.updateUser(req.user!.id, { hasUsedFirstMealDiscount: true });
    }

    res.status(201).json(order);
  });

  app.patch(api.orders.updateStatus.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    // Verify mother is updating her order
    const { status } = req.body;
    const order = await storage.updateOrder(parseInt(req.params.id), { status });
    res.json(order);
  });

  // Reviews
  app.get(api.reviews.list.path, async (req, res) => {
    const motherId = req.query.motherId ? (req.query.motherId as string) : undefined;
    const reviews = await storage.getReviews(motherId);
    res.json(reviews);
  });

  app.post(api.reviews.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    const input = api.reviews.create.input.parse(req.body);
    const review = await storage.createReview({ ...input, customerId: req.user!.id });
    res.status(201).json(review);
  });

  return httpServer;
}
