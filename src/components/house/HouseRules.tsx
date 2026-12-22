import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { houseRules } from '@/content/house'
import { site } from '@/content/site'

export function HouseRules() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{site.houseHeading}</CardTitle>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible defaultValue="rule-0">
          {houseRules.map((rule, index) => (
            <AccordionItem key={rule.title} value={`rule-${index}`}>
              <AccordionTrigger>{rule.title}</AccordionTrigger>
              <AccordionContent>{rule.detail}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </CardContent>
    </Card>
  )
}
