import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Slot } from "radix-ui"

// Pulsanti della prova B: Oswald 700 maiuscolo, bordo di 2 px, neri al passaggio del mouse.
// Il rosso è solo dell'azione principale. Focus: anello nero a distanza.
const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1 font-display font-bold whitespace-nowrap uppercase select-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-nero disabled:cursor-not-allowed disabled:border-grigio-1 disabled:bg-carta-2 disabled:text-grigio-2 aria-disabled:cursor-not-allowed aria-disabled:border-dashed [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        // azione principale: l'unico uso dell'accento
        default:
          "border-2 border-accento bg-primary text-primary-foreground hover:border-nero hover:bg-nero active:bg-carta active:text-nero aria-disabled:border-grigio-1 aria-disabled:bg-carta-2 aria-disabled:text-grigio-2",
        secondary:
          "border-2 border-nero bg-secondary text-secondary-foreground hover:bg-nero hover:text-carta active:bg-carta-2 active:text-nero aria-pressed:bg-nero aria-pressed:text-carta aria-disabled:border-grigio-2 aria-disabled:bg-carta aria-disabled:text-grigio-2",
        link: "border-transparent bg-transparent px-0! font-sans font-normal text-foreground normal-case underline underline-offset-2 hover:decoration-2",
      },
      size: {
        // big 20 px, medium 16 px del Figma; la piccola da 12 px è esclusa (audit A10)
        default: "min-h-6 min-w-6 px-3 text-xl",
        md: "min-h-6 min-w-6 px-2 text-base",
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
