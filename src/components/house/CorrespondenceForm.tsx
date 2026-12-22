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
        <CardTitle>Leave a note for the house</CardTitle>
        <CardDescription>
          Correspondence is filed after midnight. Do not include your true address.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="grid gap-4" onSubmit={onSubmit}>
          <div className="grid gap-2">
            <Label htmlFor="visitor-name">Name you are willing to lose</Label>
            <Input id="visitor-name" name="name" placeholder="A borrowed name" required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="visitor-note">What you heard behind the glass</Label>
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
