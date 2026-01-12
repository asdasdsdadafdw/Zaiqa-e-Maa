import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { ShinyButton } from "@/components/ui/shiny-button";
import { Menu, X, ChefHat, ShoppingBag, User } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function Navbar() {
  const { user, logout } = useAuth();
  const [location] = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const isActive = (path: string) => location === path;

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Browse Meals", href: "/meals" },
  ];

  if (user?.role === "mother") {
    navLinks.push({ name: "Dashboard", href: "/dashboard" });
  } else if (user?.role === "customer") {
    navLinks.push({ name: "My Orders", href: "/orders" });
  }

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="flex h-20 items-center justify-between">
          
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform group-hover:scale-110">
              <ChefHat className="h-6 w-6" />
            </div>
            <div className="flex flex-col">
              <span className="font-display text-xl font-bold text-foreground">
                Zaika-e-Maa
              </span>
              <span className="hidden text-[10px] font-medium tracking-wider text-muted-foreground sm:block">
                HOMEMADE WITH LOVE
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link 
                key={link.href} 
                href={link.href} 
                className={`text-sm font-medium transition-colors hover:text-primary ${isActive(link.href) ? 'text-primary' : 'text-foreground/80'}`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Auth/Actions */}
          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger className="focus:outline-none">
                  <Avatar className="h-10 w-10 border-2 border-primary/10 transition-transform hover:scale-105">
                    <AvatarImage src={user.profileImageUrl || undefined} />
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {user.username?.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 rounded-xl p-2">
                  <div className="px-2 py-1.5 text-sm font-semibold text-foreground">
                    {user.name || user.username}
                  </div>
                  <div className="px-2 py-1.5 text-xs text-muted-foreground border-b mb-1">
                    {user.email}
                  </div>
                  <Link href="/profile">
                    <DropdownMenuItem className="cursor-pointer rounded-lg">
                      <User className="mr-2 h-4 w-4" /> Profile
                    </DropdownMenuItem>
                  </Link>
                  {user.role === 'customer' && (
                    <Link href="/cart">
                      <DropdownMenuItem className="cursor-pointer rounded-lg">
                        <ShoppingBag className="mr-2 h-4 w-4" /> Cart
                      </DropdownMenuItem>
                    </Link>
                  )}
                  <DropdownMenuItem 
                    className="cursor-pointer rounded-lg text-destructive focus:text-destructive"
                    onClick={() => logout()}
                  >
                    Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link href="/api/login">
                <ShinyButton size="sm">
                  Login / Join
                </ShinyButton>
              </Link>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button 
            className="md:hidden p-2 text-foreground/80 hover:text-primary"
            onClick={() => setIsMobileOpen(!isMobileOpen)}
          >
            {isMobileOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t bg-background"
          >
            <div className="flex flex-col gap-4 p-6">
              {navLinks.map((link) => (
                <Link 
                  key={link.href} 
                  href={link.href}
                  onClick={() => setIsMobileOpen(false)}
                  className={`text-lg font-medium ${isActive(link.href) ? 'text-primary' : 'text-foreground/80'}`}
                >
                  {link.name}
                </Link>
              ))}
              <div className="pt-4 border-t">
                {user ? (
                  <div className="flex flex-col gap-4">
                     <Link href="/profile" onClick={() => setIsMobileOpen(false)}>
                      <span className="flex items-center gap-2 text-foreground/80">
                        <User className="h-5 w-5" /> Profile
                      </span>
                    </Link>
                    <button 
                      onClick={() => logout()}
                      className="flex items-center gap-2 text-destructive font-medium"
                    >
                      Log out
                    </button>
                  </div>
                ) : (
                  <Link href="/api/login">
                    <ShinyButton className="w-full">
                      Login / Join
                    </ShinyButton>
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
