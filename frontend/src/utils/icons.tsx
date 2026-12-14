import {
  BookOpen,
  Briefcase,
  Bus,
  CarTaxiFront,
  Coffee,
  CreditCard,
  Dumbbell,
  Film,
  Fuel,
  Gift,
  GraduationCap,
  HeartPulse,
  Home,
  Laptop,
  Navigation,
  Package,
  Plane,
  Repeat,
  Shirt,
  ShoppingBag,
  ShoppingBasket,
  Smartphone,
  Stethoscope,
  Tag,
  TrainFront,
  User,
  Utensils,
  Wallet,
  Zap,
  type LucideIcon,
} from 'lucide-react';

export const CATEGORY_ICON_MAP: Record<string, LucideIcon> = {
  Home,
  Utensils,
  ShoppingBasket,
  Navigation,
  TrainFront,
  Bus,
  CarTaxiFront,
  Smartphone,
  ShoppingBag,
  Shirt,
  Stethoscope,
  Film,
  Repeat,
  User,
  Package,
  Coffee,
  CreditCard,
  Wallet,
  Fuel,
  Gift,
  GraduationCap,
  HeartPulse,
  Dumbbell,
  Plane,
  Zap,
  BookOpen,
  Briefcase,
  Laptop,
  Tag,
};

export const CATEGORY_ICON_OPTIONS = Object.keys(CATEGORY_ICON_MAP);

export function CategoryIcon({
  name,
  className = 'h-4 w-4',
}: {
  name?: string;
  className?: string;
}) {
  const Icon = (name && CATEGORY_ICON_MAP[name]) || Package;
  return <Icon className={className} aria-hidden="true" />;
}
