import { cva, type VariantProps } from 'class-variance-authority'
import type { HTMLAttributes } from 'react'
import { liquidGlass } from '@/lib/liquidGlass'
import { cn } from '@/lib/utils'

const alertVariants = cva(cn(liquidGlass, 'relative w-full px-4 py-3 text-sm'), {
  variants: {
    variant: {
      default: 'text-foreground',
      warning: 'text-foreground',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
})

type AlertProps = HTMLAttributes<HTMLDivElement> & VariantProps<typeof alertVariants>

export function Alert({ className, variant, ...props }: AlertProps) {
  return <div role="alert" className={cn(alertVariants({ variant }), className)} {...props} />
}

export function AlertTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h5 className={cn('mb-1 tracking-tight', className)} {...props} />
}

export function AlertDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn('text-sm text-muted-foreground', className)} {...props} />
}
