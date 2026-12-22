export type PostType =
  | "general"
  | "announcement"
  | "question"
  | "discussion"
  | "story"
  | "recommendation"
  | "update"
  | "job"
  | "housing"
  | "event";

export const POST_TYPES: PostType[] = [
  "general",
  "announcement",
  "question",
  "discussion",
  "story",
  "recommendation",
  "update",
  "job",
  "housing",
  "event",
];

/** Categories offered in the composer/filter UI. */
export const POST_CATEGORIES: PostType[] = [
  "general",
  "announcement",
  "question",
  "discussion",
  "story",
  "recommendation",
  "update",
];
