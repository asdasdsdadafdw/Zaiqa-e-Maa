import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useUpdateUser } from "@/hooks/use-resources";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ShinyButton } from "@/components/ui/shiny-button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { User, Utensils, CheckCircle2 } from "lucide-react";
import { Toaster } from "@/components/ui/toaster";
import { useToast } from "@/hooks/use-toast";

export default function Onboarding() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const updateUser = useUpdateUser();
  const [, setLocation] = useLocation();
  const [role, setRole] = useState<"customer" | "mother">("customer");
  const [step, setStep] = useState(1);

  // Form state
  const [formData, setFormData] = useState({
    name: user?.username || "",
    phone: "",
    address: "",
    bio: "",
    cnic: "", // Only for mothers
  });

  if (isLoading) return null;
  
  // If user already has a role, redirect
  if (user?.role) {
    // Only redirect if role is valid (some legacy users might have role set but incomplete profile)
    // For now assume simple check
    // setLocation(user.role === 'mother' ? '/dashboard' : '/');
  }

  const handleSubmit = async () => {
    try {
      const dataToSubmit: any = {
        name: formData.name,
        phone: formData.phone,
        address: formData.address,
        role: role,
      };

      if (role === 'mother') {
        dataToSubmit.bio = formData.bio;
        dataToSubmit.cnic = formData.cnic;
      }

      await updateUser.mutateAsync(dataToSubmit);
      
      toast({
        title: "Welcome to Zaika-e-Maa!",
        description: "Your profile has been set up successfully.",
      });

      // Redirect based on role
      setLocation(role === 'mother' ? '/dashboard' : '/');
    } catch (error) {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-secondary/30 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-2xl"
      >
        <div className="text-center mb-8">
          <h1 className="font-display text-4xl font-bold mb-2">Welcome, {user?.username}!</h1>
          <p className="text-muted-foreground">Let's set up your profile to get started.</p>
        </div>

        <Card className="border-none shadow-xl">
          <CardHeader>
            <CardTitle>
              {step === 1 ? "Choose your Role" : "Complete Profile"}
            </CardTitle>
            <CardDescription>
              {step === 1 
                ? "How would you like to use Zaika-e-Maa?" 
                : "Tell us a bit more about yourself."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {step === 1 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div 
                  className={`cursor-pointer rounded-xl border-2 p-6 transition-all hover:border-primary ${role === 'customer' ? 'border-primary bg-primary/5' : 'border-border'}`}
                  onClick={() => setRole('customer')}
                >
                  <div className="bg-primary/10 w-12 h-12 rounded-full flex items-center justify-center mb-4 text-primary">
                    <User />
                  </div>
                  <h3 className="font-bold text-lg mb-2">I want to Order Food</h3>
                  <p className="text-sm text-muted-foreground">Browse home-cooked meals and get them delivered to your door.</p>
                  {role === 'customer' && <CheckCircle2 className="text-primary mt-4 ml-auto" />}
                </div>

                <div 
                  className={`cursor-pointer rounded-xl border-2 p-6 transition-all hover:border-primary ${role === 'mother' ? 'border-primary bg-primary/5' : 'border-border'}`}
                  onClick={() => setRole('mother')}
                >
                  <div className="bg-primary/10 w-12 h-12 rounded-full flex items-center justify-center mb-4 text-primary">
                    <Utensils />
                  </div>
                  <h3 className="font-bold text-lg mb-2">I want to Cook (Mother)</h3>
                  <p className="text-sm text-muted-foreground">Share your delicious recipes and earn from home.</p>
                  {role === 'mother' && <CheckCircle2 className="text-primary mt-4 ml-auto" />}
                </div>

                <ShinyButton 
                  className="md:col-span-2 mt-4" 
                  onClick={() => setStep(2)}
                >
                  Continue
                </ShinyButton>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Full Name</Label>
                  <Input 
                    value={formData.name} 
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="Enter your full name"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Phone Number</Label>
                  <Input 
                    value={formData.phone} 
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    placeholder="03XXXXXXXXX"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Address</Label>
                  <Textarea 
                    value={formData.address} 
                    onChange={(e) => setFormData({...formData, address: e.target.value})}
                    placeholder="Complete delivery address"
                  />
                </div>

                {role === 'mother' && (
                  <>
                    <div className="space-y-2">
                      <Label>CNIC Number (for verification)</Label>
                      <Input 
                        value={formData.cnic} 
                        onChange={(e) => setFormData({...formData, cnic: e.target.value})}
                        placeholder="XXXXX-XXXXXXX-X"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Bio / About your cooking</Label>
                      <Textarea 
                        value={formData.bio} 
                        onChange={(e) => setFormData({...formData, bio: e.target.value})}
                        placeholder="Tell customers about your specialty dishes..."
                      />
                    </div>
                  </>
                )}

                <div className="flex gap-4 pt-4">
                  <ShinyButton 
                    variant="outline" 
                    onClick={() => setStep(1)}
                    className="flex-1"
                  >
                    Back
                  </ShinyButton>
                  <ShinyButton 
                    onClick={handleSubmit} 
                    className="flex-1"
                    isLoading={updateUser.isPending}
                  >
                    Complete Setup
                  </ShinyButton>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
