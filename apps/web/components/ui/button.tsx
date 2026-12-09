import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

/*
 * Buttons with a little depth: a top-to-bottom gradient, a slightly darker edge, a 1px light
 * line along the inside top, and a soft shadow under it. "soft" corners are the default.
 */
const buttonStyles = cva(
  "group/button relative inline-flex shrink-0 items-center justify-center gap-1.5 border font-medium whitespace-nowrap transition-[background-color,border-color,color,box-shadow,transform,filter] duration-150 ease-out outline-none select-none focus-visible:ring-4 focus-visible:ring-foreground/10 focus-visible:outline-none active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
  {
    variants: {
      variant: {
        // Blue, lighter at the top. The inset line and the blue-tinted shadow give it the "pressed glass" look.
        default:
          "border-[oklch(0.49_0.19_263)] bg-[linear-gradient(to_bottom,oklch(0.67_0.16_259),oklch(0.56_0.2_263))] text-white shadow-[inset_0_1px_0_oklch(1_0_0/30%),0_1px_2px_oklch(0.35_0.15_263/30%),0_4px_12px_-4px_oklch(0.55_0.2_263/50%)] [text-shadow:0_1px_1px_oklch(0.3_0.15_263/35%)] hover:brightness-[1.06] active:brightness-95",
        // Off-white with a faint gradient, a light grey edge and a white inner top line.
        outline:
          "border-black/15 bg-[linear-gradient(to_bottom,oklch(1_0_0),oklch(0.97_0_0))] text-foreground shadow-[inset_0_1px_0_oklch(1_0_0),0_1px_2px_oklch(0_0_0/6%),0_2px_6px_-2px_oklch(0_0_0/7%)] hover:bg-[linear-gradient(to_bottom,oklch(0.995_0_0),oklch(0.955_0_0))] dark:border-white/10 dark:bg-[linear-gradient(to_bottom,oklch(0.27_0.005_260),oklch(0.215_0.005_260))] dark:shadow-[inset_0_1px_0_oklch(1_0_0/9%),0_1px_2px_oklch(0_0_0/40%)] dark:hover:bg-[linear-gradient(to_bottom,oklch(0.3_0.005_260),oklch(0.24_0.005_260))]",
        glass:
          "glass border-transparent text-foreground hover:bg-card/80",
        ghost: "border-transparent text-muted-foreground hover:bg-foreground/[0.04] hover:text-foreground",
        link: "h-auto border-transparent px-0 text-foreground underline decoration-foreground/25 underline-offset-4 hover:decoration-foreground",
      },
      size: {
        // Compact, like a toolbar button: 28 / 30 / 32px tall.
        sm: "h-7 px-2.5 text-label [&_svg:not([class*='size-'])]:size-3",
        default: "h-[30px] px-3 text-label",
        lg: "h-8 px-3.5 text-body-sm",
        icon: "size-7",
        "icon-sm": "size-6 [&_svg:not([class*='size-'])]:size-3",
      },
      shape: {
        pill: "rounded-full",
        soft: "rounded-[8px]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      shape: "soft",
    },
  }
)

// Merged with cn, so a className passed in (say h-7) replaces the size's own value.
function buttonVariants({ className, ...props }: VariantProps<typeof buttonStyles> & { className?: string } = {}) {
  return cn(buttonStyles(props), className)
}

function Button({
  className,
  variant,
  size,
  shape,
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonStyles>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonStyles({ variant, size, shape, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
