import { cva, type VariantProps } from 'class-variance-authority'
import type { HTMLAttributes } from 'react'
import { liquidGlassChip } from '@/lib/liquidGlass'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs tracking-wide',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-foreground text-background',
        secondary: cn(liquidGlassChip, 'text-foreground'),
        outline: cn(liquidGlassChip, 'text-foreground'),
        warning: cn(liquidGlassChip, 'text-foreground'),
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

type BadgeProps = HTMLAttributes<HTMLDivElement> & VariantProps<typeof badgeVariants>

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />
}
