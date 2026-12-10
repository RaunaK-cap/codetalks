"use client"

import { Toggle as TogglePrimitive } from "@base-ui/react/toggle"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const toggleVariants = cva(
  "group/toggle inline-flex items-center justify-center gap-1 rounded-lg text-sm font-medium whitespace-nowrap transition-all outline-none hover:bg-muted hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 aria-pressed:bg-muted data-[state=on]:bg-muted dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        // Selected: the dark button in light mode, the white button in dark mode (same depth as ui/button).
        outline:
          "border border-input bg-transparent hover:bg-muted aria-pressed:border-[oklch(0.2_0.005_260)] aria-pressed:bg-[linear-gradient(to_bottom,oklch(0.3_0.005_260),oklch(0.2_0.005_260))] aria-pressed:text-white aria-pressed:shadow-[inset_0_1px_0_oklch(1_0_0/12%),0_1px_2px_oklch(0_0_0/20%),0_2px_6px_-2px_oklch(0_0_0/25%)] aria-pressed:hover:text-white dark:aria-pressed:border-black/15 dark:aria-pressed:bg-[linear-gradient(to_bottom,oklch(1_0_0),oklch(0.93_0_0))] dark:aria-pressed:text-[oklch(0.16_0.006_260)] dark:aria-pressed:shadow-[inset_0_1px_0_oklch(1_0_0),0_1px_2px_oklch(0_0_0/40%)] dark:aria-pressed:hover:text-[oklch(0.16_0.006_260)]",
      },
      size: {
        default:
          "h-8 min-w-8 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        sm: "h-7 min-w-7 rounded-[min(var(--radius-md),12px)] px-2.5 text-caption has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 min-w-9 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Toggle({
  className,
  variant = "default",
  size = "default",
  ...props
}: TogglePrimitive.Props & VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive
      data-slot="toggle"
      className={cn(toggleVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Toggle, toggleVariants }
