// Staff only: proxy.ts requires an admin session for /api/portal/social-only*.
import { NextResponse } from "next/server";
import { bufferConfigured, listQueue, schedulePost, SCHEDULED_LIMIT } from "@/lib/buffer";
import { getSocialOnlyPost, updateSocialOnlyPost } from "@/lib/socialOnlyPosts";
import { checkCaption, claimProblems, postWords, type BufferService, type SocialPlatformKey } from "@/lib/socialRules";
import { SITE_URL } from "@/lib/site";

export const maxDuration = 60;

export async function GET(request: Request) {
  if (!bufferConfigured()) return NextResponse.json({ success: true, connected: false, posts: [] });
  try {
    const fresh = new URL(request.url).searchParams.get("fresh") === "1";
    return NextResponse.json({ success: true, connected: true, limit: SCHEDULED_LIMIT, posts: await listQueue(fresh) });
  } catch (error: any) {
    console.error("Error in GET /api/portal/social-only/buffer:", error);
    return NextResponse.json({ success: false, connected: true, error: error.message }, { status: 502 });
  }
}

const SERVICES: Record<SocialPlatformKey, BufferService[]> = {
  instagram: ["instagram"],
  facebook: ["facebook"],
  linkedin: ["linkedin"],
  instagramStory: ["instagram"],
  instagramCarousel: ["instagram", "facebook"],
  instagramReel: ["instagram", "facebook"],
};

const fail = (error: string, status = 400) => NextResponse.json({ success: false, error }, { status });

// Schedules one approved post on one channel. Nothing here runs by itself:
// it is only called when a member of staff presses Schedule.
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { postId, platform, service, dueAt } = body as {
      postId: string;
      platform: SocialPlatformKey;
      service: BufferService;
      dueAt: string;
    };
    if (!SERVICES[platform]?.includes(service)) return fail("That post can't go to that channel.");
    if (!(new Date(dueAt).getTime() > Date.now())) return fail("Choose a date and time in the future.");

    const post = await getSocialOnlyPost(postId);
    if (!post) return fail("Post not found.", 404);
    const content = post[platform];
    if (!content) return fail("That post has nothing for this format.");
    if (post.archived) return fail("Restore the post before scheduling it.");
    if (content.status !== "approved") return fail("Approve the post first.");

    const record = `${platform}:${service}`;
    const earlier = post.buffer?.[record];
    if (earlier) {
      // Stops a double press, or two people, making the same post twice. A post
      // since removed from Buffer can be scheduled again.
      const stillThere = (await listQueue(true)).some((p) => p.id === earlier.postId);
      if (stillThere) return fail("This post is already waiting in Buffer.", 409);
    }

    let caption = "";
    let imageUrls: string[] = [];
    let videoUrl: string | undefined;
    let type: "post" | "story" | "reel" = "post";

    if (platform === "instagramCarousel") {
      const carousel = post.instagramCarousel!;
      if (!carousel.slides.length || carousel.slides.some((s) => !s.imageUrl)) return fail("Every slide needs a picture first.");
      caption = carousel.caption;
      imageUrls = carousel.slides.map((s) => s.imageUrl!);
    } else if (platform === "instagramReel") {
      const reel = post.instagramReel!;
      if (!reel.videoUrl) return fail("Attach the video first.");
      caption = reel.caption;
      videoUrl = reel.videoUrl;
      type = "reel";
    } else {
      const single = post[platform]!;
      if (!single.imageUrl) return fail("Add a picture first.");
      caption = platform === "instagramStory" ? "" : single.caption;
      imageUrls = [single.imageUrl];
      if (platform === "instagramStory") type = "story";
    }

    const problems = claimProblems(postWords(platform, content));
    if (problems.length) return fail(`Edit the words before scheduling. ${problems.join(" ")}`);

    const blocked = checkCaption(platform === "instagramCarousel" && service === "facebook" ? "facebook" : platform, caption).find((i) => i.blocks);
    if (blocked) return fail(blocked.text);
    if (imageUrls.length > 10) return fail("Buffer takes up to 10 pictures in one post.");

    const absolute = (url: string) => new URL(url, SITE_URL).toString();
    const bufferId = await schedulePost({
      service,
      type,
      text: caption,
      dueAt: new Date(dueAt).toISOString(),
      imageUrls: imageUrls.map(absolute),
      videoUrl: videoUrl ? absolute(videoUrl) : undefined,
      altText: post.topic,
      category: post.category,
    });

    const updated = await updateSocialOnlyPost(postId, (current) => ({
      ...current,
      buffer: { ...current.buffer, [record]: { postId: bufferId, dueAt: new Date(dueAt).toISOString() } },
    }));
    return NextResponse.json({ success: true, post: updated });
  } catch (error: any) {
    console.error("Error in POST /api/portal/social-only/buffer:", error);
    return fail(error.message || "Failed to schedule the post.", 502);
  }
}
