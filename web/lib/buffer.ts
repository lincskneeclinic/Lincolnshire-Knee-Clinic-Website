// Server-only. Talks to Buffer (the clinic's scheduling tool) using the
// BUFFER_API_KEY set on the web host. https://developers.buffer.com
import type { BufferService } from "./socialRules";
import type { PostType } from "./postTypes";

const API_URL = "https://api.buffer.com";
const UPLOAD_URL = "https://uploads.buffer.com/uploads/url";

/** The clinic's own Buffer organisation. A key for any other account is refused. */
const CLINIC_ORGANIZATION_ID = "6b2d826fd217bde0f07835a0";

export const SCHEDULED_LIMIT = 10;

/** The category tags in the clinic's Buffer, so results can be compared by category. */
const CATEGORY_TAGS: Record<PostType, string> = {
  news: "6b34c261929979eff7af4505",
  research: "6b34c261131484acae68065e",
  education: "6b34c26283506ddadd2b2de7",
  exercise: "6b34c26257756705bfad15f3",
  "did-you-know": "6b34c26283506ddadd2b2de8",
  "behind-the-scenes": "6b34c262816c717eb78c52b2",
};

export function bufferConfigured(): boolean {
  return !!process.env.BUFFER_API_KEY;
}

function key(): string {
  const value = process.env.BUFFER_API_KEY;
  if (!value) throw new Error("Buffer is not connected yet (BUFFER_API_KEY is not set).");
  return value;
}

async function gql<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key()}` },
    body: JSON.stringify({ query, variables }),
    cache: "no-store",
  });
  const body = await res.json().catch(() => null);
  if (res.status === 429) throw new Error("Buffer's request limit has been reached. Try again in 15 minutes.");
  if (res.status === 401) throw new Error("Buffer refused the key. It may have expired: make a new one in Buffer.");
  if (!res.ok || !body || body.errors?.length) {
    throw new Error(`Buffer: ${body?.errors?.[0]?.message || `request failed (${res.status})`}`);
  }
  return body.data as T;
}

export interface BufferChannel {
  id: string;
  service: string;
  name: string;
}

let channelCache: { at: number; channels: BufferChannel[] } | null = null;

export async function listChannels(): Promise<BufferChannel[]> {
  if (channelCache && Date.now() - channelCache.at < 60 * 60_000) return channelCache.channels;
  const account = await gql<{ account: { organizations: Array<{ id: string }> } }>(
    `query { account { organizations { id } } }`
  );
  if (!account.account.organizations.some((o) => o.id === CLINIC_ORGANIZATION_ID)) {
    throw new Error("The Buffer key belongs to a different account, not the clinic's. Nothing was done.");
  }
  const data = await gql<{ channels: BufferChannel[] }>(
    `query($input: ChannelsInput!) { channels(input: $input) { id service name } }`,
    { input: { organizationId: CLINIC_ORGANIZATION_ID } }
  );
  channelCache = { at: Date.now(), channels: data.channels };
  return data.channels;
}

export interface QueuedPost {
  id: string;
  status: string;
  text: string;
  dueAt: string | null;
  service: string;
  thumbnail: string | null;
  pictures: number;
}

let queueCache: { at: number; posts: QueuedPost[] } | null = null;

/** Posts waiting to go out (and any that failed), soonest first. Cached briefly to stay inside Buffer's limits. */
export async function listQueue(fresh = false): Promise<QueuedPost[]> {
  if (!fresh && queueCache && Date.now() - queueCache.at < 5 * 60_000) return queueCache.posts;
  const channels = await listChannels();
  const data = await gql<{
    posts: {
      edges: Array<{
        node: {
          id: string;
          status: string;
          text: string | null;
          dueAt: string | null;
          channelId: string;
          assets: Array<{ thumbnail: string | null }> | null;
        };
      }>;
    };
  }>(
    `query($input: PostsInput!) {
      posts(first: 100, input: $input) {
        edges { node { id status text dueAt channelId assets { thumbnail } } }
      }
    }`,
    { input: { organizationId: CLINIC_ORGANIZATION_ID, filter: { status: ["scheduled", "sending", "error"] } } }
  );
  const posts = data.posts.edges
    .map(({ node }) => ({
      id: node.id,
      status: node.status,
      text: node.text || "",
      dueAt: node.dueAt,
      service: channels.find((c) => c.id === node.channelId)?.service || "",
      thumbnail: node.assets?.[0]?.thumbnail || null,
      pictures: node.assets?.length || 0,
    }))
    .sort((a, b) => (a.dueAt || "").localeCompare(b.dueAt || ""));
  queueCache = { at: Date.now(), posts };
  return posts;
}

/** Buffer only accepts media it has fetched itself, so hand it the public address first. */
async function uploadMedia(url: string): Promise<string> {
  const filename = decodeURIComponent(new URL(url).pathname.split("/").pop() || "picture.jpg");
  const res = await fetch(UPLOAD_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key()}`, Prefer: "wait=30" },
    body: JSON.stringify({ url, metadata: { filename, organizationId: CLINIC_ORGANIZATION_ID } }),
  });
  const body = await res.json().catch(() => null);
  if (res.status === 200 && body?.id) return body.id;
  if (res.status === 202) throw new Error("Buffer is still processing the file. Press Schedule again in a minute.");
  throw new Error(`Buffer could not take the picture or video (${res.status}).`);
}

export interface NewBufferPost {
  service: BufferService;
  type: "post" | "story" | "reel";
  text: string;
  dueAt: string;
  imageUrls: string[];
  videoUrl?: string;
  altText: string;
  category?: PostType;
}

export async function schedulePost(post: NewBufferPost): Promise<string> {
  const channel = (await listChannels()).find((c) => c.service === post.service);
  if (!channel) throw new Error(`No ${post.service} channel is connected in Buffer.`);

  const assets: Array<Record<string, unknown>> = [];
  if (post.videoUrl) {
    assets.push({ video: { id: await uploadMedia(post.videoUrl) } });
  } else {
    for (const url of post.imageUrls) {
      assets.push({ image: { id: await uploadMedia(url), metadata: { altText: post.altText } } });
    }
  }

  const metadata =
    post.service === "instagram"
      ? { instagram: { type: post.type, shouldShareToFeed: post.type !== "story" } }
      : post.service === "facebook"
        ? { facebook: { type: post.type } }
        : undefined;

  const data = await gql<{ createPost: { post?: { id: string }; message?: string } }>(
    `mutation($input: CreatePostInput!) {
      createPost(input: $input) {
        ... on PostActionSuccess { post { id } }
        ... on MutationError { message }
      }
    }`,
    {
      input: {
        channelId: channel.id,
        text: post.text,
        schedulingType: "automatic",
        mode: "customScheduled",
        dueAt: post.dueAt,
        assets,
        ...(metadata ? { metadata } : {}),
        ...(post.category ? { tagIds: [CATEGORY_TAGS[post.category]] } : {}),
      },
    }
  );
  queueCache = null;
  if (!data.createPost.post) throw new Error(`Buffer: ${data.createPost.message || "the post was not accepted."}`);
  return data.createPost.post.id;
}
