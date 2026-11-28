import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@/components/ui/avatar"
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
