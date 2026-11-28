"use client"

import { createParts } from "@ui-sdk/react/primitive"
import { board } from "./board.ts"

const parts = createParts(board, {
  root: "div",
  frame: "div",
  pane: "div",
  world: "div",
  item: "div",
  handle: "button",
  action: "button",
})

export const BoardRoot = parts.Root
export const BoardFrame = parts.Frame
export const BoardPane = parts.Pane
export const BoardWorld = parts.World
export const BoardItem = parts.Item
export const BoardHandle = parts.Handle
export const BoardAction = parts.Action
