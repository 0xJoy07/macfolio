import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "default" };

export function Button({ variant = "default", className, ...props }: ButtonProps) {
  return <button {...props} data-variant={variant} className={cn(
    "cursor-pointer rounded-lg px-5 py-2.5 font-medium transition-colors focus-visible:outline-2",
    className,
  )} />;
}
