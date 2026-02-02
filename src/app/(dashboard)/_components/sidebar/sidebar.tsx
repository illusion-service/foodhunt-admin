"use client";

import {
  BarChart2Icon,
  Bell,
  ChefHatIcon,
  CircleDollarSign,
  ClipboardListIcon,
  HomeIcon,
  Mail,
  PackageIcon,
  SettingsIcon,
  ShoppingBag,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

import logo from "@/assets/images/logo.png";

export const Sidebar = () => {
  const pathname = usePathname();

  const menuItems = [
    {
      name: "Dashboard",
      icon: HomeIcon,
      href: "/",
    },
    {
      name: "Stores",
      icon: ClipboardListIcon,
      href: "/stores",
    },
    {
      name: "Users",
      icon: ChefHatIcon,
      href: "/users",
    },
    {
      name: "Orders",
      icon: ShoppingBag,
      href: "/orders",
    },
    {
      name: "Notifications",
      icon: Bell,
      href: "/notifications",
    },
    {
      name: "Applications",
      icon: PackageIcon,
      href: "/applications",
    },
    {
      name: "Transactions",
      icon: BarChart2Icon,
      href: "/transactions",
    },
    {
      name: "Payouts",
      icon: CircleDollarSign,
      href: "/payouts",
    },
    {
      name: "Email Requests",
      icon: Mail,
      href: "/email-requests",
    },
    {
      name: "Settings",
      icon: SettingsIcon,
      href: "/settings",
    },
  ];

  return (
    <aside className="w-64 bg-white shadow-lg border-r border-gray-border h-full">
      <div className="p-6 border-b border-gray-border">
        <Link href={"/"}>
          <Image
            src={logo}
            alt="FoodHunt"
            className="ml-[-4px] lg:ml-0 w-12 h-12"
          />
        </Link>
      </div>
      <nav className="p-4">
        {menuItems.map((item) => (
          <Link
            key={item.name}
            href={item.href}
            className={`flex items-center px-4 py-3 mb-2 !rounded-[12px] 
              hover:bg-accent 
              hover:text-primary 
              transition-colors duration-200 
              group
              ${
                item.href === pathname
                  ? "bg-primary text-white"
                  : "text-label-text"
              }`}>
            <item.icon className="mr-3 group-hover:text-primary" size={20} />
            <span className="font-medium group-hover:text-primary">
              {item.name}
            </span>
          </Link>
        ))}
      </nav>
    </aside>
  );
};
