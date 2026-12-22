import type { ReactNode } from 'react'
import { HorrorText } from '@/components/ui/HorrorText'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'

type PageHeaderProps = {
  eyebrow?: string
  title: string
  description?: string
  actions?: ReactNode
}

export function PageHeader({ eyebrow, title, description, actions }: PageHeaderProps) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-end sm:justify-between sm:p-8">
        <div className="max-w-2xl">
          {eyebrow ? (
            <Badge variant="warning" className="mb-3 uppercase tracking-[0.22em]">
              {eyebrow}
            </Badge>
          ) : null}
          <h1 className="font-serif text-4xl leading-none text-foreground sm:text-5xl">
            <HorrorText text={title} />
          </h1>
          {description ? (
            <p className="mt-3 text-base text-muted-foreground sm:text-lg">
              <HorrorText text={description} />
            </p>
          ) : null}
        </div>
        {actions}
      </CardContent>
    </Card>
  )
}
