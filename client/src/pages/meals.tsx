import { useMeals } from "@/hooks/use-resources";
import { Navbar } from "@/components/layout/navbar";
import { MealCard } from "@/components/meal-card";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { useState } from "react";
import { type Meal } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ShinyButton } from "@/components/ui/shiny-button";

export default function MealsPage() {
  const { data: meals, isLoading } = useMeals();
  const [search, setSearch] = useState("");
  const { toast } = useToast();
  
  // Basic filtering
  const filteredMeals = meals?.filter(meal => 
    meal.name.toLowerCase().includes(search.toLowerCase()) || 
    meal.description.toLowerCase().includes(search.toLowerCase())
  );

  const handleAddToCart = (meal: Meal) => {
    // In a real app, this would add to global cart state context
    // For this prototype, we'll just show a toast
    toast({
      title: "Added to Cart",
      description: `${meal.name} has been added to your cart.`,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="bg-primary/5 py-12 mb-8">
        <div className="container mx-auto px-4 text-center">
          <h1 className="font-display text-4xl font-bold mb-4">Discover Home Cooked Meals</h1>
          <p className="text-muted-foreground mb-8">Authentic flavors from kitchens across your city.</p>
          
          <div className="max-w-md mx-auto relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input 
              className="pl-10 h-12 rounded-full shadow-sm bg-white" 
              placeholder="Search for biryani, karahi, daal..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 pb-20">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-80 bg-muted animate-pulse rounded-2xl"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredMeals?.map((meal) => (
              <MealCard 
                key={meal.id} 
                meal={meal} 
                onAddToCart={handleAddToCart}
              />
            ))}
            
            {filteredMeals?.length === 0 && (
              <div className="col-span-full text-center py-20 text-muted-foreground">
                No meals found matching your search.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
