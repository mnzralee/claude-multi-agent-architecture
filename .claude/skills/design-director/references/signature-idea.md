# The signature idea: how to get a screen nobody has seen before

Use this when the owner wants something memorable, calls a screen generic, or the surface is small and emotional
(a confirmation, an empty state, a first run, an error, a goodbye). Skip it for a form, a table or a settings page:
there the pattern people already know is the better design.

**Standing: Judgement, from one project.** A confirmation page rejected as "AI slop" was redesigned with this method
and the owner loved the result. One case is a lead, not a law. Add the next case to section 7.

## 1. The shift in thinking

A generic screen is an arrangement: icon, heading, text, button, in a box. A signature screen is **one idea that does
the work of all of them**. Ask "what is this moment?" before "what goes on this screen?".

| Step | Question | Worked example (a confirmation page) |
|---|---|---|
| 1. Name the human moment | What just changed for this person? | "I was waiting, and now I have an answer" |
| 2. Find its verb | What is the change, as a movement? | Something on its way **arrives** |
| 3. Find one object that can do that verb | What single thing can live through every state? | One drawn line crossing the whole screen |
| 4. Tell each state with that object alone | Where is it, in each state? | Travelling, arrived, settled, stopped part way, leaving flat |
| 5. Tie it to the brand's own form | What in the mark, craft or place is already ours? | The line crosses itself the way the logo's letter does |
| 6. Remove everything it made unnecessary | What can go now? | The card, the icon, the tick, the photo, the badge |

**The test of the idea:** say it in one sentence with no style words. "While we confirm, the line travels; when the
answer arrives, the same line goes round once and leaves." If the sentence needs "clean", "modern" or "elegant", it is
still a mood and not an idea.

## 2. Five checks before building

1. **Truthful.** Each state of the object means something real. Nothing looks finished before it is.
2. **Complete.** It covers the dull and the bad states too: busy, refused, already done, nothing here, goodbye. An idea
   that only works for success is decoration.
3. **Ownable.** Put a competitor's logo on it. If it still fits, push further.
4. **Silent.** Words alone still say everything. The object adds feeling and never carries a fact by itself.
5. **One.** There is no second idea. When two compete, the weaker one goes, however good it is.

## 3. Seeds, not instructions

Give each designer a **seed**: a sentence that names where the meaning lives and forbids the easy way out. Never give a
layout. Three seeds that really differ put the meaning in three different places:

| Where the meaning lives | Seed form |
|---|---|
| In a drawing | "The drawing is the design. One <object> at the scale of the whole screen carries the person from A to B. No photograph." |
| In people | "The human moment is the design. A real photograph fills a true part of the screen. It must be complete without it." |
| In structure or type | "The <journey, number, word> is the design. Not a widget: make the whole composition that passage." |

End each seed with: "This is a seed, not a drawing. Push it until only this brand could own it, and drop any part that
does not work." Do not use all three by habit. Choose the places where this product's truth could live.

## 4. The brief that works

Keep these parts, in this order. Each one earned its place.

1. **The owner's own words**, quoted, with the rejected screen as a picture. A paraphrase loses the anger and the taste.
2. **The exact words of every state**, written and approved first. Designers then compose real content.
3. **The seed**, and the note that others are working on different ideas, so commit to this one.
4. **One component draws every state.** This constraint is what turns a picture into a system.
5. **Compose for the hardest real place first** (a phone inside an email app), then the large screen as its own layout.
6. **Build it running**, in a throwaway route, with every state reachable by address. A description cannot be judged.
7. **The eye loop:** capture, open every picture, ask "would the owner call this slop?", fix, at least three rounds.
8. **Report weaknesses.** Say that the judges will see the same pictures.

Ban the reflexes by name: centred card, tick in a circle, warning triangle, glow, gradient button, stock photo of hands
and seedlings, stepper with dots, spaced small capitals above every title.

## 5. Judging

- Judges built nothing and take their own captures. They never score from the designer's notes.
- Two lenses are enough: **art and craft**, and **the person and the engineering**. When both choose the same design by
  different routes, trust it.
- They must be free to fail every candidate, name the exact trigger for "generic", and list must-fixes in order.
- **Graft with restraint.** Take parts of the losers only when they serve the winning idea (a position in words, a
  better button place). Refuse a good part that brings a second idea.
- Then look yourself. A score is not taste.

## 6. From a good idea to a finished piece

The first winner was a direction, not a final. These faults were invisible in the designer's own report:

| Fault | Rule |
|---|---|
| The curve read as a letter by accident | Draw the mark alone, large, in six variants side by side. Ask what else it looks like |
| The colour followed the page, not the stroke | Colour changes with meaning, so it travels with the thing that moves |
| The title faded in on first paint | Words are complete in the first frame. Only a change animates |
| The words blinked when the answer came | Old and new overlap, so the title's place is never empty |
| A goodbye got the same celebration as a welcome | Give each state its own emotional weight |
| The large screen had leftover space | Empty space needs a reason a person could say aloud |
| The drawing crossed the title in a small window | Follow the container, not the browser, if it will be reused |
| Green words on a problem title | A success colour never appears on a failure |
| A faint line carried meaning at 2 to 1 | A graphic that means something needs 3 to 1 |

Motion: one continuous movement of the same object from waiting to answered, under about 900 ms, never delaying reading
or tapping. Every micro animation answers an action or a change, and has a reason you can name. Reduced motion shows the
finished picture at once.

**Show the owner the winner before it is wired into real pages.** One large capture, one phone capture, one strip of
frames. Being loved early is cheap; being rejected late is not.

## 7. Cost, and what to run

| Budget | Run |
|---|---|
| Tight (the default) | One strong designer writes three seeds and one-sentence ideas, builds **one**, and does the eye loop. You judge with section 5 |
| Normal | Two seeds built, one independent judge with both lenses, one refine pass |
| The owner asks for the best | Three seeds built, two judges, one refine pass, one critic. In the source case the design and judging stage alone used about 1.8 million tokens, so say the cost first |

Spend the strong model on the idea and the drawing. Use a cheaper one for captures, states and wiring.

Capture every state, size and motion frame with `../scripts/capture-states.mjs` (its first lines show the use).

| Case | Idea in one sentence | What the owner said |
|---|---|---|
| Confirmation pages | One line travels while we confirm, then goes round once and leaves | Loved it, after rejecting the page it replaces |
