"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import animationData from "@/assets/lottie/error.json";

import dynamic from "next/dynamic";
import { AppButton } from "../app-button";
import { MoveLeft } from "lucide-react";

const Lottie = dynamic(() => import("lottie-react"), { ssr: false });

export const ErrorState: React.FC<IProps> = ({
  clickFunc,
  btnText = "Retry",
  text,
  captionText,
  fullHeight = false,
}) => {
  const router = useRouter();
  const goBack = () => {
    router.back();
  };
  return (
    <div
      className={`${
        fullHeight ? "h-full flex-1" : ""
      } flex flex-col items-center justify-center text-center`}>
      <div className="relative w-[200px] h-[200px] mx-auto">
        <Lottie
          animationData={animationData}
          loop={true}
          autoplay
          height={200}
          width={200}
        />
      </div>

      <div className="text-py_black-950 font-semibold text-[1rem] px-4 lg:px-8">
        {captionText}
      </div>
      <div className="text-py_black-400 text-[1rem] font-normal mb-8 px-4 lg:px-8">
        {text}
      </div>
      {btnText && clickFunc && (
        <div className="flex items-center gap-4">
          <AppButton variant="SecondaryOutline" click={goBack}>
            <MoveLeft className="mr-2" />
            Go back
          </AppButton>
          <AppButton extraClass="!px-8" click={clickFunc}>
            {btnText}
          </AppButton>
        </div>
      )}
    </div>
  );
};

interface IProps {
  clickFunc: () => void;
  btnText?: string | React.ReactNode;
  text: string;
  captionText: string;
  fullHeight?: boolean;
}
