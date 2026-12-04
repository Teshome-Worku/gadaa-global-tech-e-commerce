import {
  Camera,
  Headphones,
  Laptop,
  LayoutGrid,
  Printer,
  Smartphone,
  Tablet,
} from "lucide-react";
import type { CategoryInfo } from "@/data/catalog";

interface CategoryIconProps {
  name: CategoryInfo["iconName"] | "all";
  className?: string;
}

export function CategoryIcon({ name, className = "w-5 h-5" }: CategoryIconProps) {
  switch (name) {
    case "smartphone":
      return <Smartphone className={className} aria-hidden="true" />;
    case "laptop":
      return <Laptop className={className} aria-hidden="true" />;
    case "tablet":
      return <Tablet className={className} aria-hidden="true" />;
    case "printer":
      return <Printer className={className} aria-hidden="true" />;
    case "camera":
      return <Camera className={className} aria-hidden="true" />;
    case "headphones":
      return <Headphones className={className} aria-hidden="true" />;
    case "all":
    default:
      return <LayoutGrid className={className} aria-hidden="true" />;
  }
}
