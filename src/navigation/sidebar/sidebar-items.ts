import {
  LayoutDashboard,
  Package,
  Layers,
  MessageCircle,
  Star,
  Users,
  Settings,
  Image as ImageIcon,
  MapPin,
  TicketPercent
} from "lucide-react";

export interface NavSubItem {
  title: string;
  url: string;
  icon?: any;
  comingSoon?: boolean;
  newTab?: boolean;
  isNew?: boolean;
}

export interface NavMainItem {
  title: string;
  url: string;
  icon?: any;
  subItems?: NavSubItem[];
  comingSoon?: boolean;
  newTab?: boolean;
  isNew?: boolean;
}

export interface NavGroup {
  id: number;
  label?: string;
  items: NavMainItem[];
}

export const sidebarItems: NavGroup[] = [
  {
    id: 1,
    label: "Overview",
    items: [
      {
        title: "Dashboard",
        url: "/dashboard/default",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    id: 2,
    label: "Content Management",
    items: [
      {
        title: "Our Services",
        url: "/dashboard/tours",
        icon: Package,
      },
      {
        title: "Popular Destinations",
        url: "/dashboard/sections/destinations",
        icon: MapPin,
      },
      {
        title: "Budget Chips",
        url: "/dashboard/sections/budget-trips",
        icon: TicketPercent,
      },
      {
        title: "Honeymoon Specials",
        url: "/dashboard/sections/honeymoon",
        icon: Layers,
      },
      {
        title: "Testimonials",
        url: "/dashboard/testimonials",
        icon: Star,
      },
    ],
  },
  {
    id: 3,
    label: "Business",
    items: [
      {
        title: "Enquiries",
        url: "/dashboard/enquiries",
        icon: MessageCircle,
      },
      {
        title: "Media Library",
        url: "/dashboard/media",
        icon: ImageIcon,
      },
    ],
  },
  {
    id: 4,
    label: "System",
    items: [
      {
        title: "Users",
        url: "/dashboard/users",
        icon: Users,
      },
      {
        title: "Settings",
        url: "/dashboard/settings",
        icon: Settings,
      }
    ],
  },
];
