import { Meal } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShinyButton } from "@/components/ui/shiny-button";
import { Clock, IndianRupee } from "lucide-react";
import { motion } from "framer-motion";

interface MealCardProps {
  meal: Meal;
  onAddToCart?: (meal: Meal) => void;
  showActions?: boolean;
}

export function MealCard({ meal, onAddToCart, showActions = true }: MealCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="overflow-hidden rounded-2xl border-none shadow-lg hover:shadow-xl transition-shadow bg-card h-full flex flex-col">
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          {meal.imageUrl ? (
            <img 
              src={meal.imageUrl} 
              alt={meal.name} 
              className="h-full w-full object-cover transition-transform duration-500 hover:scale-110"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-secondary text-secondary-foreground">
              <span className="text-4xl">🥘</span>
            </div>
          )}
          <div className="absolute top-3 right-3">
            <Badge variant="secondary" className="backdrop-blur-md bg-white/90 text-foreground font-bold shadow-sm">
              Rs. {meal.price}
            </Badge>
          </div>
        </div>

        <div className="p-5 flex flex-col flex-grow">
          <div className="flex justify-between items-start mb-2">
            <h3 className="font-display text-xl font-bold line-clamp-1 text-foreground">
              {meal.name}
            </h3>
          </div>
          
          <p className="text-muted-foreground text-sm line-clamp-2 mb-4 flex-grow">
            {meal.description}
          </p>

          <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
            <div className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              <span>{meal.mealTime === 'lunch' ? 'Lunch' : 'Dinner'}</span>
            </div>
            {meal.allowRoti && (
              <Badge variant="outline" className="text-[10px] py-0 h-5">
                + Roti Available
              </Badge>
            )}
          </div>

          {showActions && (
            <ShinyButton 
              onClick={() => onAddToCart?.(meal)}
              className="w-full text-sm py-2 h-10 rounded-lg"
              variant="primary"
            >
              Order Now
            </ShinyButton>
          )}
        </div>
      </Card>
    </motion.div>
  );
}
