import { z } from "zod";

// Story plan consumed by the render engine (docs/RENDER_ENGINE.md).
// One plan = one video. Times are seconds, positions are studs.

export const SetId = z.enum(["street", "hall"]);
export type SetId = z.infer<typeof SetId>;

export const ActionId = z.enum([
  "idle", "talk", "walk", "run", "wave", "point", "shock", "laugh",
  "sit", "fall", "sink", "face",
]);
export type ActionId = z.infer<typeof ActionId>;

export const FaceId = z.enum([
  "neutral", "happy", "joy", "sad", "shock", "angry", "worried", "talk", "talk2",
]);
export type FaceId = z.infer<typeof FaceId>;

export const ShotSize = z.enum(["wide", "mid", "medium", "close"]);
export const ShotHeight = z.enum(["ground", "chest", "face", "high", "top"]);

export const AvatarSpec = z.object({
  name: z.string(),
  skin: z.string(),
  shirt: z.string(),
  pants: z.string(),
  shoes: z.string(),
  hair: z.string(),
  height: z.number().positive().default(1),
});
export type AvatarSpec = z.infer<typeof AvatarSpec>;

export const PlanWord = z.object({
  w: z.string(),
  t: z.number().nonnegative(), // beat-local time the word appears
});
export type PlanWord = z.infer<typeof PlanWord>;

export const PlanAction = z.object({
  who: z.string(),               // cast key
  do: ActionId,
  at: z.number().nonnegative(),  // beat-local start
  dur: z.number().positive().optional(),
  to: z.tuple([z.number(), z.number(), z.number()]).optional(), // walk/run target
  face: FaceId.optional(),       // for do:"face"
});
export type PlanAction = z.infer<typeof PlanAction>;

export const PlanShot = z.object({
  on: z.string().optional(),     // cast key; defaults to first placed actor
  size: ShotSize.optional(),
  height: ShotHeight.optional(),
  az: z.number().optional(),     // degrees, 0 = in front of subject
  at: z.number().nonnegative().optional(),
});
export type PlanShot = z.infer<typeof PlanShot>;

export const PlanBeat = z.object({
  text: z.string(),              // narration text for this beat
  set: SetId.default("street"),
  at: z.number().nonnegative(),
  dur: z.number().positive(),
  place: z.record(z.string(), z.tuple([z.number(), z.number(), z.number()])),
  words: z.array(PlanWord).default([]),
  do: z.array(PlanAction).default([]),
  shots: z.array(PlanShot).default([]),
});
export type PlanBeat = z.infer<typeof PlanBeat>;

export const StoryPlan = z.object({
  seed: z.number().int().default(7),
  fps: z.number().int().min(1).max(60).default(30),
  lighting: z.object({ shadows: z.boolean().default(true) }).default({ shadows: true }),
  cast: z.record(z.string(), AvatarSpec),
  beats: z.array(PlanBeat).min(1),
});
export type StoryPlan = z.infer<typeof StoryPlan>;
