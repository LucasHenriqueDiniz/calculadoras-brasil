import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

/** Every button is a key of the machine (src/device.css). A link that acts as one uses this too. */
const buttonVariants = cva("key", {
  variants: {
    variant: {
      default: "key-sun",
      outline: "",
      secondary: "key-mint",
      ghost: "key-flat",
    },
    size: {
      default: "",
      sm: "min-h-11 rounded-[14px] px-3.5 text-[0.95rem]",
      icon: "w-12 px-0",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "default",
  },
});

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
