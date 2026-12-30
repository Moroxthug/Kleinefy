# States, surfaces and status colour

Adapted from the button-states, surface-separation and status-colors-and-errors skills in dembrandt-skills,
Copyright (c) 2026 Dembrandt, MIT, https://github.com/dembrandt/dembrandt-skills. Kleinefy changes: the examples were
rewritten for our tokens, the React and Tailwind material was removed, and the status palette was taken out: the
identity has no status colours, and the accent is never one.

## Every interactive element has six states

| State | Trigger | Signal |
|---|---|---|
| Rest | Default | Base token, `cursor: pointer` on anything you can act on |
| Hover | Pointer over | One step lighter, or one of the hovers in `motion.md`; never a scaled block |
| Active | Press | `scale(.98)` on a button |
| Focus | Keyboard | A `:focus-visible` outline of 2px in `--accent` with a 3px offset and no fill change |
| Disabled | Unavailable | Opacity around .4 with `cursor: not-allowed`, and shape and size unchanged |
| Loading | Work in progress | Non-interactive with stable width, and a status message if the wait is long |

Derive the hover and active colours from the base by stepping lightness, not by picking new colours. In dark mode,
lighten on hover instead of darkening. Use `outline` for focus rather than `box-shadow`, and never set `outline: none`
without a replacement. The cursor does not change while something loads. The element shows the progress itself.

The button in the stylesheet of record already carries rest, hover, active and focus:

```css
.btn{transition:background-color .3s var(--soft),border-color .3s var(--soft),color .3s var(--soft),transform .3s var(--ease)}
.btn:active{transform:scale(.98)}
.btn-light:hover{background:#fff}
.btn-ghost:hover{background:rgba(255,255,255,.07);border-color:var(--line-3)}
:focus-visible{outline:2px solid var(--accent);outline-offset:3px;border-radius:var(--r-xs)}
```

No Kleinefy page has a disabled or loading control yet, so the catalogue has none. If a page needs one, it goes
through "When something is missing" in SKILL.md; the signal in the table above is the starting point.

## One means of separation per surface

A surface can be set apart from its background by a border, by elevation or by a fill. Use one of them. A border shows
where the surface ends, which suits dense interfaces, tables and forms. Elevation shows that something floats above the
page, which suits sheets, popovers and menus. A fill shows that something belongs together, which suits sections and
sidebars. A card with a border, a shadow and a distinct fill all at once states its edge three times, and that is the
usual reason a screen feels heavy.

Kleinefy leans on hairlines (`--line-0` to `--line-3`) and space, and its one raised surface is glass. A nested surface
changes strategy instead of repeating it, so a glass panel holds rows separated by hairlines and space, never another panel. Beyond two levels of
visible nesting, flatten the structure.

Opacity communicates state, as in disabled, loading or dragging. It never tints a colour. A tint is a real token,
because a translucent colour has no fixed value and its contrast cannot be checked. Never set `opacity` on an
element whose background already has alpha. The glass panels are the deliberate exception, and text on glass needs a
contrast guarantee that holds against the worst backdrop.

## Status colour

The identity has no status colours. No Kleinefy page has a form, a saved state or anything that can fail, so none
was ever chosen, and red, amber and green are not in the palette (amber is banned outright). Do not invent them. If a
page needs to show an error, a warning or a success, that goes through "When something is missing" in SKILL.md.
Until then a state is said in words, in `--text`, next to the thing it is about, and never by colour alone. The
accent is the brand's and never means a status.

An error says what happened, why if the cause is known and useful, and what to do next. Transient failures get a retry.
A validation error sits next to its field. Destructive actions are confirmed, and the confirmation states the consequence
before the reader acts ("Delete this project and its 12 files? This cannot be undone.").
