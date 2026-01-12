## Packages
framer-motion | Page transitions, entry animations, and micro-interactions
lucide-react | Beautiful icons for all UI elements
date-fns | Formatting dates for orders and subscriptions
clsx | Utility for conditional class names
tailwind-merge | Utility for merging tailwind classes

## Notes
Tailwind Config - extend fontFamily:
fontFamily: {
  display: ["var(--font-display)"],
  body: ["var(--font-body)"],
  handwriting: ["var(--font-handwriting)"], 
}
Colors:
Using a warm palette (Orange/Red/Brown) for the food theme.
Primary: Orange/Terracotta
Secondary: Warm Gray/Beige
Background: Very light cream/white

Integration:
Auth is handled via Replit Auth (/api/login).
Users need to select a role on first login if not set.
