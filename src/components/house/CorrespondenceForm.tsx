import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useHaunt } from '@/haunt/useHaunt'

export function CorrespondenceForm() {
  const haunt = useHaunt()
  const [sent, setSent] = useState(false)

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSent(true)
    haunt.trigger('whisper', {
      text: 'Your letter was received. Something else read it first.',
    })
    haunt.trigger('knock', { count: 2 })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Correspondence</CardTitle>
        <CardDescription>A letter for the house.</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="grid gap-4" onSubmit={onSubmit}>
          <div className="grid gap-2">
            <Label htmlFor="visitor-name">Name</Label>
            <Input id="visitor-name" name="name" placeholder="Your name" required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="visitor-note">Message</Label>
            <Textarea
              id="visitor-note"
              name="note"
              placeholder="It knocked in a rhythm I almost recognized."
              required
            />
          </div>
          <Button type="submit">{sent ? 'The house has the letter' : 'Send into the walls'}</Button>
        </form>
      </CardContent>
    </Card>
  )
}
