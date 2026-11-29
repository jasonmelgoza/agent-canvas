import { render, screen } from "@testing-library/react"
import { expect, test } from "vitest"
import { Avatar, AvatarImage } from "./avatar.tsx"
import { Button } from "./button.tsx"
import { Input } from "./input.tsx"
import { Textarea } from "./textarea.tsx"

test("button press scale is on by default and optional to disable", () => {
  render(<Button>Save</Button>)
  const save = screen.getByRole("button", { name: "Save" })
  expect(save.className).toContain("scale-[0.96]")
  expect(save.className).not.toContain("transition-all")

  render(<Button static>Hold</Button>)
  const hold = screen.getByRole("button", { name: "Hold" })
  expect(hold.className).not.toContain("scale-[0.96]")
})

test("avatar images use a neutral inset outline", () => {
  const { container } = render(
    <Avatar>
      <AvatarImage alt="" src="data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'/%3E" />
    </Avatar>,
  )
  const avatar = container.querySelector("[data-slot='avatar']")
  expect(avatar?.className).toContain("outline-black/10")
  expect(avatar?.className).toContain("dark:outline-white/10")
  expect(avatar?.className).not.toContain("mix-blend")
})

test("fields keep their borders and name the colors they transition", () => {
  render(
    <>
      <Input aria-label="Name" />
      <Textarea aria-label="Notes" />
    </>,
  )
  const input = screen.getByRole("textbox", { name: "Name" })
  const notes = screen.getByRole("textbox", { name: "Notes" })
  expect(input.className).toContain("h-10")
  expect(input.className).toContain("border-input")
  expect(input.className).toContain("transition-[color,background-color,border-color]")
  expect(notes.className).toContain("text-pretty")
  expect(notes.className).not.toContain("transition-colors")
})
