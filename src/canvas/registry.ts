import type { ComponentType } from "react"
import {
  AvatarGroupPreview,
  AvatarImagePreview,
  AvatarInitialsPreview,
  AvatarSizesPreview,
} from "./previews.tsx"

export type CanvasItem = {
  id: string
  name: string
  x: number
  y: number
  width: number
  height: number
  Preview: ComponentType
}

export const canvasItems: readonly CanvasItem[] = [
  {
    id: "avatar-image",
    name: "Avatar · image",
    x: 64,
    y: 56,
    width: 112,
    height: 112,
    Preview: AvatarImagePreview,
  },
  {
    id: "avatar-initials",
    name: "Avatar · initials fallback",
    x: 280,
    y: 56,
    width: 176,
    height: 112,
    Preview: AvatarInitialsPreview,
  },
  {
    id: "avatar-sizes",
    name: "Avatar · sizes",
    x: 64,
    y: 292,
    width: 248,
    height: 128,
    Preview: AvatarSizesPreview,
  },
  {
    id: "avatar-group",
    name: "Avatar · group/stack",
    x: 400,
    y: 292,
    width: 200,
    height: 112,
    Preview: AvatarGroupPreview,
  },
]
