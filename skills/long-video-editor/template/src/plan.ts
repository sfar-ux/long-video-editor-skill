import type React from "react";
import type { Shot, ShotProps, Sound } from "./edit";
import * as own from "./own";
import { BigNumber, End, Points, Thing, Title, Verdict, Versus } from "./scenes";

/** line, the words on which the picture changes ("" is the start of the line, "END" its end), scene, its parts, then sounds: [name, words or seconds, loudness, shift] */
const shot = <P extends ShotProps>(line: string, at: string, C: React.FC<P>, props: Omit<P, keyof ShotProps>, ...sounds: Sound[]): Shot => ({ line, at, C: C as unknown as React.FC<ShotProps>, props: props as Record<string, unknown>, sounds });

export const shots: Shot[] = [
  shot("01-hook_1", "", Verdict, { about: "Is the sky blue?", text: "NOT PAINTED", on: "painted" }, ["riser", 0, 0.3], ["impact", "painted", 0.8]),
  shot("01-hook_1", "So why", Title, { text: "Why does it look blue?", mark: "blue", icon: "Cloud", on: "why" }, ["pop", "why", 0.6], ["ping", "blue", 0.5]),
  shot("01-hook_2", "", Thing, { icon: "Sun", text: "Sunlight looks white", mark: "white", on: "Sunlight" }, ["swish", 0.05, 0.6]),
  shot("01-hook_2", "but it is", Points, { title: "It is a mix", items: [{ text: "Red", icon: "Sun", colour: "#e03423", on: "red" }, { text: "Green", icon: "Sun", colour: "#0b8a4a", on: "green" }, { text: "Blue", icon: "Sun", colour: "#0a5fc0", on: "blue" }] }, ["card", "red", 0.7], ["card", "green", 0.7], ["card", "blue", 0.7]),
  shot("02-why_1", "", Thing, { icon: "Wind", text: "Air is full of tiny molecules", mark: "molecules", on: "air" }, ["pop", "molecules", 0.6]),
  shot("02-why_1", "Red light", own.Scatter, { text: "Blue bounces everywhere" }, ["swish", "Red light", 0.6], ["glitch", "Blue light", 0.4], ["pop", "bounces", 0.6]),
  shot("02-why_2", "", Title, { text: "Blue comes from the whole sky", mark: "whole sky", icon: "Eye", on: "blue" }, ["pop", "eyes", 0.6]),
  shot("02-why_2", "At sunset", Versus, { left: { title: "Noon", text: "short way through air", icon: "Sun", on: 0.1 }, right: { title: "Sunset", text: "long way through air", icon: "Sunset", on: "sunset" }, winner: "right", winnerOn: "red" }, ["card", 0.1, 0.7], ["card", "sunset", 0.7], ["success", "red", 0.5]),
  shot("03-end_1", "", BigNumber, { value: 0, from: 100, after: "%", text: "blue paint in the sky", on: "not blue" }, ["impact", "not blue", 0.7]),
  shot("03-end_1", "It is white", End, { text: "White light, taken apart", channel: "That is the sky", icon: "Sun", on: "taken apart" }, ["success", "taken apart", 0.5]),
  shot("x-end_1", "", End, { text: "Watch the full video", channel: "Your Channel", on: "full story" }, ["notify", "full story", 0.6]),
];
