import { motion } from "framer-motion";
import { useMeals } from "@/hooks/use-resources";
import { Navbar } from "@/components/layout/navbar";
import { ShinyButton } from "@/components/ui/shiny-button";
import { MealCard } from "@/components/meal-card";
import { Link } from "wouter";
import { ArrowRight, UtensilsCrossed, Heart, ShieldCheck, ChefHat } from "lucide-react";

export default function Home() {
  const { data: meals, isLoading } = useMeals();

  // Filter only active meals for display
  const featuredMeals = meals?.filter(m => m.isActive).slice(0, 3) || [];

  return (
    <div className="min-h-screen bg-background font-sans">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-24 md:pt-20 md:pb-32">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center gap-12">
            
            {/* Hero Text */}
            <motion.div 
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="flex-1 space-y-8 text-center lg:text-left"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                </span>
                Serving Fresh Home Cooked Meals
              </div>
              
              <h1 className="font-display text-5xl md:text-7xl font-bold leading-tight text-foreground">
                Zaiqa jo <br/>
                <span className="text-primary">dil ko choo le.</span>
              </h1>
              
              <p className="text-lg md:text-xl text-muted-foreground max-w-xl mx-auto lg:mx-0 font-light">
                Authentic, hygienic, and delicious homemade food delivered to your doorstep. Supporting mothers, feeding families.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                <Link href="/meals">
                  <ShinyButton className="w-full sm:w-auto h-12 text-lg">
                    Order Now <ArrowRight className="ml-2 w-4 h-4" />
                  </ShinyButton>
                </Link>
                <Link href="/api/login">
                  <ShinyButton variant="outline" className="w-full sm:w-auto h-12 text-lg">
                    Join as a Mother
                  </ShinyButton>
                </Link>
              </div>
            </motion.div>

            {/* Hero Image */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="flex-1 relative"
            >
              <div className="relative z-10 rounded-[3rem] overflow-hidden shadow-2xl rotate-3 hover:rotate-0 transition-transform duration-500">
                {/* Hero image - Pakistani food spread */}
                <img 
                  src="https://images.unsplash.com/photo-1541518763669-27fef04b14ea?w=800&q=80" 
                  alt="Delicious Pakistani Biryani" 
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-8">
                  <div className="text-white">
                    <p className="font-handwriting text-2xl mb-1 text-primary">Chef's Special</p>
                    <h3 className="font-display text-3xl font-bold">Chicken Biryani</h3>
                  </div>
                </div>
              </div>
              
              {/* Decorative blob */}
              <div className="absolute -top-10 -right-10 w-64 h-64 bg-accent/20 rounded-full blur-3xl -z-10"></div>
              <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-primary/20 rounded-full blur-3xl -z-10"></div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-secondary/30">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            {[
              { 
                icon: <UtensilsCrossed className="w-8 h-8 text-primary" />,
                title: "Homemade Taste", 
                desc: "Just like your mother makes it. Pure, authentic flavors." 
              },
              { 
                icon: <ShieldCheck className="w-8 h-8 text-primary" />,
                title: "Hygienic & Fresh", 
                desc: "Prepared in clean home kitchens with fresh ingredients." 
              },
              { 
                icon: <Heart className="w-8 h-8 text-primary" />,
                title: "Made with Love", 
                desc: "Every meal is prepared with care and affection." 
              },
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-card p-8 rounded-2xl shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-6">
                  {feature.icon}
                </div>
                <h3 className="font-display text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Meals */}
      <section className="py-24">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="font-display text-4xl font-bold mb-4">Today's Special Menu</h2>
            <p className="text-muted-foreground text-lg">
              Explore the most popular dishes cooked by our talented mothers today.
            </p>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredMeals.map((meal) => (
                <MealCard key={meal.id} meal={meal} />
              ))}
            </div>
          )}
          
          <div className="mt-12 text-center">
            <Link href="/meals">
              <ShinyButton variant="outline" className="px-8">
                View All Meals
              </ShinyButton>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-primary text-primary-foreground relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        <div className="container mx-auto px-4 lg:px-8 relative z-10 text-center">
          <h2 className="font-display text-4xl md:text-5xl font-bold mb-6">Are you a Home Chef?</h2>
          <p className="text-primary-foreground/90 text-xl max-w-2xl mx-auto mb-10">
            Join Zaika-e-Maa today and start earning by sharing your culinary skills with the world. We help you reach customers while you focus on cooking.
          </p>
          <Link href="/api/login">
            <button className="bg-white text-primary px-8 py-4 rounded-xl font-bold text-lg shadow-xl hover:shadow-2xl hover:scale-105 transition-all">
              Become a Partner
            </button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-card border-t">
        <div className="container mx-auto px-4 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 bg-primary rounded-full flex items-center justify-center text-white">
              <ChefHat size={16} />
            </div>
            <span className="font-display font-bold text-xl">Zaika-e-Maa</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © 2024 Zaika-e-Maa. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
