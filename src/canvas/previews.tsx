import { ArrowRight, LoaderCircle, Plus } from "lucide-react"
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { placeholderMark } from "./marks.ts"

export function AvatarImagePreview() {
  return (
    <Avatar size="lg">
      <AvatarImage src={placeholderMark("orbit")} alt="Geometric placeholder" />
      <AvatarFallback>OR</AvatarFallback>
    </Avatar>
  )
}

export function AvatarInitialsPreview() {
  return (
    <div className="flex items-center gap-3">
      <Avatar size="lg">
        <AvatarFallback>NV</AvatarFallback>
      </Avatar>
      <Avatar size="lg">
        <AvatarFallback className="bg-foreground text-background">BK</AvatarFallback>
      </Avatar>
    </div>
  )
}

const sizes = [
  { size: "sm", label: "sm" },
  { size: "default", label: "default" },
  { size: "lg", label: "lg" },
] as const

export function AvatarSizesPreview() {
  return (
    <div className="flex items-end gap-5">
      {sizes.map((size) => (
        <div key={size.size} className="flex flex-col items-center gap-2">
          <Avatar size={size.size}>
            <AvatarImage src={placeholderMark("ring")} alt="" />
            <AvatarFallback>S</AvatarFallback>
          </Avatar>
          <span className="text-[11px] leading-none text-muted-foreground">{size.label}</span>
        </div>
      ))}
    </div>
  )
}

const stack = [
  { id: "orbit", initials: "OR", src: placeholderMark("orbit") },
  { id: "bars", initials: "BR", src: placeholderMark("bars") },
  { id: "quarters", initials: "QT", src: null },
] as const

export function AvatarGroupPreview() {
  return (
    <AvatarGroup>
      {stack.map((entry) => (
        <Avatar key={entry.id}>
          {entry.src ? <AvatarImage alt="" src={entry.src} /> : null}
          <AvatarFallback>{entry.initials}</AvatarFallback>
        </Avatar>
      ))}
      <AvatarGroupCount>+2</AvatarGroupCount>
    </AvatarGroup>
  )
}

const buttonVariantsPreview = [
  { variant: "default", label: "default" },
  { variant: "secondary", label: "secondary" },
  { variant: "outline", label: "outline" },
  { variant: "ghost", label: "ghost" },
  { variant: "destructive", label: "destructive" },
  { variant: "link", label: "link" },
] as const

export function ButtonVariantsPreview() {
  return (
    <div className="grid grid-cols-3 items-end gap-x-5 gap-y-4">
      {buttonVariantsPreview.map((entry) => (
        <div key={entry.variant} className="flex flex-col items-center gap-2">
          <Button variant={entry.variant}>Action</Button>
          <span className="text-[11px] leading-none text-muted-foreground">{entry.label}</span>
        </div>
      ))}
    </div>
  )
}

const buttonTextSizes = [
  { size: "xs", label: "xs" },
  { size: "sm", label: "sm" },
  { size: "default", label: "default" },
  { size: "lg", label: "lg" },
] as const

export function ButtonSizesPreview() {
  return (
    <div className="flex items-end gap-5">
      {buttonTextSizes.map((entry) => (
        <div key={entry.size} className="flex flex-col items-center gap-2">
          <Button size={entry.size}>Label</Button>
          <span className="text-[11px] leading-none text-muted-foreground">{entry.label}</span>
        </div>
      ))}
      <div className="flex flex-col items-center gap-2">
        <Button size="icon" aria-label="Add">
          <Plus />
        </Button>
        <span className="text-[11px] leading-none text-muted-foreground">icon</span>
      </div>
    </div>
  )
}

export function ButtonWithIconPreview() {
  return (
    <div className="flex items-center gap-3">
      <Button>
        <Plus data-icon="inline-start" />
        Create
      </Button>
      <Button variant="outline">
        Next
        <ArrowRight data-icon="inline-end" />
      </Button>
    </div>
  )
}

export function ButtonDisabledLoadingPreview() {
  return (
    <div className="flex items-end gap-5">
      <div className="flex flex-col items-center gap-2">
        <Button disabled>Save</Button>
        <span className="text-[11px] leading-none text-muted-foreground">disabled</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <Button disabled aria-busy="true">
          <LoaderCircle className="animate-spin" data-icon="inline-start" />
          Saving
        </Button>
        <span className="text-[11px] leading-none text-muted-foreground">loading</span>
      </div>
    </div>
  )
}

export function InputPlaceholderValuePreview() {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-col items-center gap-2">
        <Input
          aria-label="Name"
          autoComplete="off"
          className="w-56"
          id="input-name"
          name="name"
          placeholder="Name"
        />
        <span className="text-[11px] leading-none text-muted-foreground">placeholder</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <Input
          aria-label="Filled name"
          autoComplete="off"
          className="w-56"
          defaultValue="Field note"
          id="input-filled-name"
          name="filled-name"
        />
        <span className="text-[11px] leading-none text-muted-foreground">value</span>
      </div>
    </div>
  )
}

export function InputDisabledInvalidPreview() {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-col items-center gap-2">
        <Input
          aria-label="Disabled name"
          autoComplete="off"
          className="w-56"
          defaultValue="Locked"
          disabled
          id="input-disabled-name"
          name="disabled-name"
        />
        <span className="text-[11px] leading-none text-muted-foreground">disabled</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <Input
          aria-invalid="true"
          aria-label="Invalid name"
          autoComplete="off"
          className="w-56"
          defaultValue="Required"
          id="input-invalid-name"
          name="invalid-name"
        />
        <span className="text-[11px] leading-none text-muted-foreground">invalid</span>
      </div>
    </div>
  )
}

export function TextareaPlaceholderValuePreview() {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-col items-center gap-2">
        <Textarea
          aria-label="Notes"
          autoComplete="off"
          className="w-64"
          id="textarea-notes"
          name="notes"
          placeholder="Write a note"
        />
        <span className="text-[11px] leading-none text-muted-foreground">placeholder</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <Textarea
          aria-label="Filled notes"
          autoComplete="off"
          className="w-64"
          defaultValue="Kept in place."
          id="textarea-filled-notes"
          name="filled-notes"
        />
        <span className="text-[11px] leading-none text-muted-foreground">value</span>
      </div>
    </div>
  )
}

export function TextareaDisabledInvalidPreview() {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-col items-center gap-2">
        <Textarea
          aria-label="Disabled notes"
          autoComplete="off"
          className="w-64"
          defaultValue="Locked note"
          disabled
          id="textarea-disabled-notes"
          name="disabled-notes"
        />
        <span className="text-[11px] leading-none text-muted-foreground">disabled</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <Textarea
          aria-invalid="true"
          aria-label="Invalid notes"
          autoComplete="off"
          className="w-64"
          defaultValue="Needs a change."
          id="textarea-invalid-notes"
          name="invalid-notes"
        />
        <span className="text-[11px] leading-none text-muted-foreground">invalid</span>
      </div>
    </div>
  )
}
