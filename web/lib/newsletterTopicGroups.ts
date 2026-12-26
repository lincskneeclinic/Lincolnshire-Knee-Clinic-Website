// Shared by the topic search on the server and the card that shows its results.
export const TOPIC_GROUPS = ["In the news", "New research", "Patients are asking"] as const;

export interface TopicIdea {
  group: (typeof TOPIC_GROUPS)[number];
  topic: string;
  /** What was found or asked, and how much weight it can bear. */
  why: string;
  sources: { title: string; url: string; site: string; date: string }[];
}

/** A topic ticked to go into a newsletter. */
export type TickedTopic = Pick<TopicIdea, "topic" | "why" | "sources">;

export const MAX_TICKED = 4;
