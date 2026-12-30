import { NextResponse } from "next/server";
import {
  getSocialOnlyPost,
  updateSocialOnlyPost,
  deleteSocialOnlyPost,
  archiveSocialOnlyPost,
  unarchiveSocialOnlyPost,
  SocialOnlyPost,
} from "@/lib/socialOnlyPosts";
import { claimProblems, postWords } from "@/lib/socialRules";
import { isPostType } from "@/lib/postTypes";
import { rewriteSocialCaption, rewriteCarouselSlides } from "@/lib/socialWriterAgent";

export const maxDuration = 60;

type Platform = "instagram" | "facebook" | "linkedin" | "instagramStory" | "instagramCarousel" | "instagramReel";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const post = await getSocialOnlyPost(id);
    if (!post) {
      return NextResponse.json({ success: false, error: "Post not found." }, { status: 404 });
    }
    return NextResponse.json({ success: true, post });
  } catch (error: any) {
    console.error("Error in GET /api/portal/social-only/[id]:", error);
    return NextResponse.json({ success: false, error: "Failed to load post" }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    // Post-level actions — apply to the whole post, not one platform's caption.
    if (body.action === "archive" || body.action === "unarchive") {
      const updated =
        body.action === "archive" ? await archiveSocialOnlyPost(id) : await unarchiveSocialOnlyPost(id);
      if (!updated) {
        return NextResponse.json({ success: false, error: "Post not found." }, { status: 404 });
      }
      return NextResponse.json({ success: true, post: updated });
    }

    if (body.action === "category") {
      if (body.category !== "" && !isPostType(body.category)) {
        return NextResponse.json({ success: false, error: "Choose one of the categories." }, { status: 400 });
      }
      const updated = await updateSocialOnlyPost(id, (post) => ({ ...post, category: body.category || undefined }));
      if (!updated) {
        return NextResponse.json({ success: false, error: "Post not found." }, { status: 404 });
      }
      return NextResponse.json({ success: true, post: updated });
    }

    if (body.action === "pictureSources") {
      const updated = await updateSocialOnlyPost(id, (post) => ({
        ...post,
        pictureSources: { ...post.pictureSources, ...body.pictureSources },
      }));
      if (!updated) {
        return NextResponse.json({ success: false, error: "Post not found." }, { status: 404 });
      }
      return NextResponse.json({ success: true, post: updated });
    }

    const platform: Platform | undefined = body.platform;

    if (!platform || !["instagram", "facebook", "linkedin", "instagramStory", "instagramCarousel", "instagramReel"].includes(platform)) {
      return NextResponse.json({ success: false, error: "A valid platform is required." }, { status: 400 });
    }

    const existing = await getSocialOnlyPost(id);
    if (!existing) {
      return NextResponse.json({ success: false, error: "Post not found." }, { status: 404 });
    }

    // A post with a flagged claim can't be approved. If new words came with the
    // approval they are still saved, as pending, so nothing typed is lost.
    if (body.status === "approved" && body.action !== "regenerate") {
      const current: any = existing[platform] || {};
      const next = { ...current };
      for (const key of ["caption", "script", "slides", "imageUrl", "pictureTitle", "pictureText"]) {
        if (body[key] !== undefined) next[key] = body[key];
      }
      const problems = claimProblems(postWords(platform, next));
      if (problems.length) {
        if (body.caption === undefined && body.script === undefined && body.slides === undefined) {
          return NextResponse.json(
            { success: false, error: `Edit the words before approving. ${problems.join(" ")}` },
            { status: 400 }
          );
        }
        body.status = "pending";
      }
    }

    if (platform === "instagramCarousel") {
      if (body.action === "regenerate") {
        const rewritten = await rewriteCarouselSlides(
          existing.topic,
          existing.instagramCarousel?.slides || [],
          body.revisionNotes
        );
        const updated = await updateSocialOnlyPost(id, (post) => ({
          ...post,
          instagramCarousel: {
            caption: post.instagramCarousel?.caption || rewritten.caption,
            imagePromptSuggestion: rewritten.imagePromptSuggestion,
            slides: rewritten.slides,
            status: "pending",
          },
        }));
        return NextResponse.json({ success: true, post: updated });
      }

      const updated = await updateSocialOnlyPost(id, (post) => {
        const next: SocialOnlyPost = { ...post };
        const existingCarousel = post.instagramCarousel || { caption: "", imagePromptSuggestion: "", slides: [], status: "pending" };
        next.instagramCarousel = {
          caption: body.caption !== undefined ? body.caption : existingCarousel.caption,
          imagePromptSuggestion: body.imagePromptSuggestion !== undefined ? body.imagePromptSuggestion : existingCarousel.imagePromptSuggestion,
          slides: body.slides !== undefined ? body.slides : existingCarousel.slides,
          status: body.status !== undefined ? body.status : existingCarousel.status,
        };
        return next;
      });
      return NextResponse.json({ success: true, post: updated });
    }

    if (platform === "instagramReel") {
      if (body.action === "regenerate") {
        const rewritten = await rewriteSocialCaption(
          existing.topic,
          platform,
          existing.instagramReel?.script || "",
          body.revisionNotes
        );
        const updated = await updateSocialOnlyPost(id, (post) => ({
          ...post,
          instagramReel: {
            caption: rewritten.caption,
            imagePromptSuggestion: rewritten.imagePromptSuggestion,
            script: rewritten.caption,
            status: "pending",
          },
        }));
        return NextResponse.json({ success: true, post: updated });
      }

      const updated = await updateSocialOnlyPost(id, (post) => {
        const next: SocialOnlyPost = { ...post };
        const existingReel = post.instagramReel || { caption: "", imagePromptSuggestion: "", script: "", status: "pending" };
        next.instagramReel = {
          caption: body.caption !== undefined ? body.caption : existingReel.caption,
          imagePromptSuggestion: body.imagePromptSuggestion !== undefined ? body.imagePromptSuggestion : existingReel.imagePromptSuggestion,
          script: body.script !== undefined ? body.script : existingReel.script,
          status: body.status !== undefined ? body.status : existingReel.status,
          videoUrl: body.videoUrl !== undefined ? body.videoUrl : existingReel.videoUrl,
          videoSource: body.videoSource !== undefined ? body.videoSource : existingReel.videoSource,
        };
        return next;
      });
      return NextResponse.json({ success: true, post: updated });
    }

    // instagram, facebook, linkedin, instagramStory
    const p = platform as "instagram" | "facebook" | "linkedin" | "instagramStory";

    if (body.action === "regenerate") {
      const rewritten = await rewriteSocialCaption(
        existing.topic,
        p,
        existing[p]?.caption || "",
        body.revisionNotes
      );
      const updated = await updateSocialOnlyPost(id, (post) => ({
        ...post,
        [p]: {
          ...post[p],
          caption: rewritten.caption,
          imagePromptSuggestion: rewritten.imagePromptSuggestion,
          ...(rewritten.pictureTitle ? { pictureTitle: rewritten.pictureTitle, pictureText: rewritten.pictureText } : {}),
          // The picture still carries the old words until it is made again.
          pictureStale: !!post[p]?.imageUrl,
          status: "pending",
        },
      }));
      return NextResponse.json({ success: true, post: updated });
    }

    const updated = await updateSocialOnlyPost(id, (post) => {
      const next: SocialOnlyPost = { ...post };
      next[p] = {
        ...post[p],
        caption: body.caption !== undefined ? body.caption : post[p]?.caption || "",
        ...(body.pictureTitle !== undefined ? { pictureTitle: body.pictureTitle, pictureText: body.pictureText || "" } : {}),
        imageUrl: body.imageUrl !== undefined ? body.imageUrl : post[p]?.imageUrl,
        pictureStale:
          body.imageUrl !== undefined
            ? false
            : post[p]?.pictureStale || (body.caption !== undefined && body.caption !== post[p]?.caption && !!post[p]?.imageUrl),
        status: body.status !== undefined ? body.status : post[p]?.status || "pending",
      };
      return next;
    });

    return NextResponse.json({ success: true, post: updated });
  } catch (error: any) {
    console.error("Error in PATCH /api/portal/social-only/[id]:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update post" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await deleteSocialOnlyPost(id);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error in DELETE /api/portal/social-only/[id]:", error);
    return NextResponse.json({ success: false, error: "Failed to delete post" }, { status: 500 });
  }
}
