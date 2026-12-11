import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Slot } from "radix-ui"

const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1 border-2 text-base font-bold whitespace-nowrap select-none disabled:cursor-not-allowed disabled:border-grigio-1 disabled:bg-carta-2 disabled:text-grigio-2 aria-disabled:cursor-not-allowed aria-disabled:border-dashed [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        // azione principale: l'unico uso dell'accento
        default:
          "border-accento bg-primary text-primary-foreground hover:border-nero",
        secondary:
          "border-nero bg-secondary text-secondary-foreground hover:bg-carta-2 aria-pressed:bg-nero aria-pressed:text-carta",
        link: "border-transparent bg-transparent px-0! font-normal text-foreground underline underline-offset-2 hover:decoration-2",
      },
      size: {
        default: "h-6 min-w-6 px-3",
        lg: "h-8 min-w-6 px-4 text-xl",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button }
