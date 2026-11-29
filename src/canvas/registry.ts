import type { ComponentType } from "react"
import {
  AvatarGroupPreview,
  AvatarImagePreview,
  AvatarInitialsPreview,
  AvatarSizesPreview,
  ButtonDisabledLoadingPreview,
  ButtonSizesPreview,
  ButtonVariantsPreview,
  ButtonWithIconPreview,
  InputDisabledInvalidPreview,
  InputPlaceholderValuePreview,
  TextareaDisabledInvalidPreview,
  TextareaPlaceholderValuePreview,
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
  {
    id: "button-variants",
    name: "Button · variants",
    x: 64,
    y: 544,
    width: 304,
    height: 188,
    Preview: ButtonVariantsPreview,
  },
  {
    id: "button-sizes",
    name: "Button · sizes",
    x: 456,
    y: 544,
    width: 408,
    height: 128,
    Preview: ButtonSizesPreview,
  },
  {
    id: "button-with-icon",
    name: "Button · with icon",
    x: 64,
    y: 856,
    width: 248,
    height: 104,
    Preview: ButtonWithIconPreview,
  },
  {
    id: "button-disabled-loading",
    name: "Button · disabled & loading",
    x: 400,
    y: 856,
    width: 240,
    height: 124,
    Preview: ButtonDisabledLoadingPreview,
  },
  {
    id: "input-placeholder-value",
    name: "Input · placeholder & value",
    x: 64,
    y: 1104,
    width: 280,
    height: 160,
    Preview: InputPlaceholderValuePreview,
  },
  {
    id: "input-disabled-invalid",
    name: "Input · disabled & invalid",
    x: 400,
    y: 1104,
    width: 280,
    height: 160,
    Preview: InputDisabledInvalidPreview,
  },
  {
    id: "textarea-placeholder-value",
    name: "Textarea · placeholder & value",
    x: 64,
    y: 1384,
    width: 320,
    height: 216,
    Preview: TextareaPlaceholderValuePreview,
  },
  {
    id: "textarea-disabled-invalid",
    name: "Textarea · disabled & invalid",
    x: 440,
    y: 1384,
    width: 320,
    height: 216,
    Preview: TextareaDisabledInvalidPreview,
  },
]
