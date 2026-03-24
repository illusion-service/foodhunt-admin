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
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
} from "@heroui/react";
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

        <Dropdown placement="bottom-end">
          <DropdownTrigger>
            <div className="flex items-center space-x-2 cursor-pointer">
              <div className="bg-primary text-white rounded-full w-10 h-10 flex items-center justify-center overflow-hidden">
                <Image
                  src={logo}
                  className="w-10 h-10 object-cover"
                  alt="FoodHunt"
                />
              </div>
              <div className="hidden md:block">
                <p className="text-body-text font-medium">Admin</p>
                <p className="text-subtitle-text text-sm">FoodHunt Admin</p>
              </div>
            </div>
          </DropdownTrigger>
          <DropdownMenu aria-label="Profile Actions" variant="flat">
            <DropdownItem
              key="profile"
              className="h-14 gap-2"
              isReadOnly
              textValue="Account Label">
              <p className="font-semibold">My Account</p>
            </DropdownItem>
            <DropdownItem
              key="settings"
              startContent={<SettingsIcon className="mr-2 h-4 w-4" />}>
              Settings
            </DropdownItem>
            <DropdownItem
              key="help"
              startContent={<HelpCircleIcon className="mr-2 h-4 w-4" />}>
              Help
            </DropdownItem>
            <DropdownItem
              key="logout"
              color="danger"
              className="text-danger"
              onPress={logout}
              startContent={<LogOutIcon className="mr-2 h-4 w-4" />}>
              Logout
            </DropdownItem>
          </DropdownMenu>
        </Dropdown>
      </div>
    </header>
  );
};
