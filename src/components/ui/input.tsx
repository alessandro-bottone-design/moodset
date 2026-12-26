import * as React from "react"
import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "min-h-6 w-full min-w-0 border-2 border-nero bg-tavola px-2 py-1 text-xl text-nero placeholder:text-grigio-2 aria-invalid:border-dashed disabled:cursor-not-allowed disabled:border-grigio-1 disabled:text-grigio-2",
        className
      )}
      {...props}
    />
  )
}

export { Input }
