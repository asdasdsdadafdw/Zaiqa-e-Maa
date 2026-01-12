import { useState } from "react";
import { Navbar } from "@/components/layout/navbar";
import { useAuth } from "@/hooks/use-auth";
import { useMeals, useOrders, useUpdateOrderStatus, useCreateMeal } from "@/hooks/use-resources";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShinyButton } from "@/components/ui/shiny-button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { format } from "date-fns";
import { Package, Utensils, Plus, DollarSign } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Dashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { data: meals } = useMeals(parseInt(user?.id || "0")); // Fetch THIS mother's meals
  const { data: orders } = useOrders(); // Should filter in backend for mother
  const createMeal = useCreateMeal();
  const updateStatus = useUpdateOrderStatus();

  // New Meal State
  const [isMealDialogOpen, setIsMealDialogOpen] = useState(false);
  const [newMeal, setNewMeal] = useState({
    name: "",
    description: "",
    price: "",
    mealTime: "lunch",
    maxDailyQuantity: "10",
    allowRoti: false,
    rotiPrice: "0",
  });

  const handleCreateMeal = async () => {
    try {
      await createMeal.mutateAsync({
        motherId: parseInt(user!.id),
        name: newMeal.name,
        description: newMeal.description,
        price: parseInt(newMeal.price),
        mealTime: newMeal.mealTime,
        maxDailyQuantity: parseInt(newMeal.maxDailyQuantity),
        allowRoti: newMeal.allowRoti,
        rotiPrice: parseInt(newMeal.rotiPrice || "0"),
        isActive: true,
      });
      setIsMealDialogOpen(false);
      toast({ title: "Success", description: "Meal added to your menu!" });
    } catch (e) {
      toast({ title: "Error", description: "Failed to create meal", variant: "destructive" });
    }
  };

  const myOrders = orders?.filter(o => o.motherId === parseInt(user?.id || "0")) || [];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="font-display text-3xl font-bold">Mother's Dashboard</h1>
          <Badge variant="outline" className="px-4 py-1 text-sm">
            {user?.isVerified ? "✅ Verified Kitchen" : "🕒 Verification Pending"}
          </Badge>
        </div>

        <Tabs defaultValue="orders" className="space-y-8">
          <TabsList className="bg-secondary p-1 rounded-xl">
            <TabsTrigger value="orders" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
              <Package className="w-4 h-4 mr-2" /> Orders
            </TabsTrigger>
            <TabsTrigger value="menu" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
              <Utensils className="w-4 h-4 mr-2" /> My Menu
            </TabsTrigger>
          </TabsList>

          {/* Orders Tab */}
          <TabsContent value="orders">
            <div className="grid gap-6">
              {myOrders.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  No orders yet. They will appear here!
                </div>
              ) : (
                myOrders.map((order) => (
                  <Card key={order.id} className="overflow-hidden">
                    <div className="bg-secondary/20 p-4 border-b flex justify-between items-center">
                      <div>
                        <span className="font-bold">Order #{order.id}</span>
                        <span className="text-sm text-muted-foreground ml-4">
                          {format(new Date(order.createdAt!), "PPp")}
                        </span>
                      </div>
                      <Badge className={
                        order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        order.status === 'cooking' ? 'bg-blue-100 text-blue-800' :
                        order.status === 'delivered' ? 'bg-green-100 text-green-800' : ''
                      }>
                        {order.status.toUpperCase()}
                      </Badge>
                    </div>
                    <CardContent className="p-6">
                      <div className="flex flex-col md:flex-row justify-between gap-6">
                        <div className="space-y-2">
                          <p className="font-medium text-lg">Delivery Address:</p>
                          <p className="text-muted-foreground">{order.deliveryAddress}</p>
                          <p className="text-sm font-medium mt-2">Method: {order.deliveryMethod}</p>
                        </div>
                        <div className="space-y-2 min-w-[200px]">
                          <p className="font-medium text-lg">Total Amount:</p>
                          <p className="text-2xl font-bold text-primary">Rs. {order.totalPrice}</p>
                          <p className="text-sm text-muted-foreground">Payment: {order.paymentMethod}</p>
                        </div>
                        <div className="flex flex-col gap-2 justify-center">
                          {order.status === 'pending' && (
                            <div className="flex gap-2">
                              <ShinyButton size="sm" onClick={() => updateStatus.mutate({ id: order.id, status: 'cooking' })}>
                                Accept & Start Cooking
                              </ShinyButton>
                              <ShinyButton variant="ghost" size="sm" className="text-destructive" onClick={() => updateStatus.mutate({ id: order.id, status: 'rejected' })}>
                                Reject
                              </ShinyButton>
                            </div>
                          )}
                          {order.status === 'cooking' && (
                            <ShinyButton size="sm" onClick={() => updateStatus.mutate({ id: order.id, status: 'ready' })}>
                              Mark Ready for Pickup
                            </ShinyButton>
                          )}
                          {order.status === 'ready' && (
                            <ShinyButton size="sm" onClick={() => updateStatus.mutate({ id: order.id, status: 'delivered' })}>
                              Mark Delivered
                            </ShinyButton>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          {/* Menu Tab */}
          <TabsContent value="menu">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Add New Card */}
              <Dialog open={isMealDialogOpen} onOpenChange={setIsMealDialogOpen}>
                <DialogTrigger asChild>
                  <button className="h-full min-h-[300px] border-2 border-dashed border-primary/30 rounded-2xl flex flex-col items-center justify-center gap-4 hover:bg-primary/5 transition-colors group">
                    <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                      <Plus size={24} />
                    </div>
                    <span className="font-bold text-lg text-primary">Add New Dish</span>
                  </button>
                </DialogTrigger>
                <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Add a New Dish</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 pt-4">
                    <div className="space-y-2">
                      <Label>Dish Name</Label>
                      <Input 
                        value={newMeal.name}
                        onChange={(e) => setNewMeal({...newMeal, name: e.target.value})}
                        placeholder="e.g. Chicken Biryani"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Description</Label>
                      <Textarea 
                        value={newMeal.description}
                        onChange={(e) => setNewMeal({...newMeal, description: e.target.value})}
                        placeholder="Describe the taste and ingredients..."
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Price (Rs.)</Label>
                        <Input 
                          type="number"
                          value={newMeal.price}
                          onChange={(e) => setNewMeal({...newMeal, price: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Daily Qty</Label>
                        <Input 
                          type="number"
                          value={newMeal.maxDailyQuantity}
                          onChange={(e) => setNewMeal({...newMeal, maxDailyQuantity: e.target.value})}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Meal Time</Label>
                      <Select 
                        value={newMeal.mealTime} 
                        onValueChange={(v) => setNewMeal({...newMeal, mealTime: v})}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="lunch">Lunch</SelectItem>
                          <SelectItem value="dinner">Dinner</SelectItem>
                          <SelectItem value="both">Both</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex items-center justify-between border p-3 rounded-lg">
                      <Label>Offer Roti (Bread)?</Label>
                      <Switch 
                        checked={newMeal.allowRoti}
                        onCheckedChange={(checked) => setNewMeal({...newMeal, allowRoti: checked})}
                      />
                    </div>

                    {newMeal.allowRoti && (
                       <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                        <Label>Price per Roti</Label>
                        <Input 
                          type="number"
                          value={newMeal.rotiPrice}
                          onChange={(e) => setNewMeal({...newMeal, rotiPrice: e.target.value})}
                        />
                      </div>
                    )}

                    <ShinyButton 
                      className="w-full mt-4" 
                      onClick={handleCreateMeal}
                      isLoading={createMeal.isPending}
                    >
                      Create Dish
                    </ShinyButton>
                  </div>
                </DialogContent>
              </Dialog>

              {/* Existing Meals */}
              {meals?.map((meal) => (
                <Card key={meal.id} className="flex flex-col justify-between">
                  <div className="p-0">
                    <div className="bg-muted h-32 w-full object-cover rounded-t-xl overflow-hidden relative">
                       {/* Placeholder for now */}
                       <div className="absolute inset-0 flex items-center justify-center text-muted-foreground/30">
                          <Utensils size={48} />
                       </div>
                       <Badge className="absolute top-2 right-2 bg-white text-black">
                         Rs. {meal.price}
                       </Badge>
                    </div>
                    <div className="p-4">
                      <h3 className="font-bold text-lg">{meal.name}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{meal.description}</p>
                      
                      <div className="flex gap-2 mt-3">
                        <Badge variant="outline">{meal.mealTime}</Badge>
                        <Badge variant="outline">Qty: {meal.maxDailyQuantity}</Badge>
                      </div>
                    </div>
                  </div>
                  <div className="p-4 pt-0 border-t bg-secondary/10 mt-4">
                    <div className="flex justify-between items-center py-2">
                      <span className="text-sm font-medium">Status</span>
                      <Switch checked={meal.isActive || false} />
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
