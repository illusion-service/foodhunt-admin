"use client";

import React from "react";
import {
  BellIcon,
  SearchIcon,
  SettingsIcon,
  HelpCircleIcon,
  LogOutIcon,
  MenuIcon,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/context";
import logo from "@/assets/images/logo.png";
import Image from "next/image";

export const Header = ({ onMenuToggle }: { onMenuToggle: () => void }) => {
  const { logout } = useAuth();

  return (
    <header className="bg-white shadow-sm py-4 px-6 flex justify-between items-center">
      <div className="flex items-center space-x-4 lg:hidden">
        <button onClick={onMenuToggle}>
          <MenuIcon className="text-subtitle-text" size={24} />
        </button>
      </div>

      <div className="hidden lg:flex items-center bg-gray-bg rounded-lg px-4 py-2 w-full lg:w-1/3">
        <SearchIcon className="text-subtitle-text mr-2" size={20} />
        <input
          type="text"
          placeholder="Search anything..."
          className="bg-transparent w-full text-body-text placeholder-subtitle-text focus:outline-none"
        />
      </div>

      <div className="flex items-center space-x-4">
        <button className="relative p-2 hover:bg-accent-light rounded-full">
          <BellIcon className="text-subtitle-text" size={20} />
          <span className="absolute top-0 right-0 h-2 w-2 bg-error rounded-full"></span>
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <div className="flex items-center space-x-2 cursor-pointer">
              <div className="bg-primary text-white rounded-full w-10 h-10 flex items-center justify-center">
                <div>
                  <Image
                    src={logo}
                    className="rounded-lg w-10 h-10"
                    alt="FoodHunt"
                  />
                </div>
              </div>
              <div className="hidden md:block">
                <p className="text-body-text font-medium">Admin</p>
                <p className="text-subtitle-text text-sm">FoodHunt Admin</p>
              </div>
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <SettingsIcon className="mr-2 h-4 w-4" />
              <span>Settings</span>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <HelpCircleIcon className="mr-2 h-4 w-4" />
              <span>Help</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-destructive focus:text-destructive-foreground hover:!text-destructive-foreground cursor-pointer"
              onClick={logout}>
              <LogOutIcon className="mr-2 h-4 w-4" />
              <span>Logout</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};
