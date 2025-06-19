"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */

import Image from "next/image";
import Link from "next/link";
import logo from "@/assets/images/logo.png";

import React from "react";

import "swiper/css";
import "swiper/css/pagination";

import { Pattern } from "@/assets/icons/pattern";

export default function AuthLayout({
  children
}: {
  children: React.ReactNode;
}) {

  return (
    <section className="w-full h-full lg:w-screen lg:min-h-screen">
      <div className="w-full lg:min-h-screen flex flex-col lg:flex-row">
        <div className="w-full h-full lg:min-h-screen lg:w-1/2 bg-white px-[25px] py-[30px] lg:px-[42px] lg:py-[50px] font-outfit">
          <div className="relative mb-[52px] lg:mb-[60px]">
            <Link href="/">
              <Image
                src={logo}
                alt="FoodHunt"
        
                className="ml-[-4px] lg:ml-0 w-10 lg:w-16 h-10 lg:h-16"
              />
            </Link>
          </div>
          <div className="lg:px-[50px] mx-auto w-full max-w-md lg:w-[500px]">
            {children}
          </div>
        </div>
        <div className="hidden lg:block w-full h-[inherit] lg:w-1/2 bg-primary overflow-y-hidden">
          <div className="relative w-full h-full">
            <div className="absolute -top-2 -right-6">
              <Pattern />
            </div>
            <div className="absolute -bottom-[240px] -left-6">
              <Pattern />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
