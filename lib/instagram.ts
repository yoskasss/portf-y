export type InstagramMedia = {
  id: string;
  media_type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM" | string;
  media_url?: string;
  thumbnail_url?: string;
  permalink?: string;
  caption?: string;
  timestamp?: string;
};

export type InstagramProfile = {
  username?: string;
  user_id?: string;
  account_type?: string;
  media_count?: number;
};

const token = process.env.INSTAGRAM_ACCESS_TOKEN;
const apiVersion = process.env.INSTAGRAM_API_VERSION || "v25.0";
const base = `https://graph.instagram.com/${apiVersion}`;

async function instagramGet<T>(path: string): Promise<T | null> {
  if (!token) return null;
  try {
    const url = new URL(`${base}/${path}`);
    url.searchParams.set("access_token", token);
    const response = await fetch(url, { next: { revalidate: 900 } });
    if (!response.ok) {
      console.error("Instagram API request failed:", response.status);
      return null;
    }
    return (await response.json()) as T;
  } catch (error) {
    console.error("Instagram API request error:", error);
    return null;
  }
}

export async function getInstagramData() {
  if (!token) return { profile: null, posts: [] as InstagramMedia[], stories: [] as InstagramMedia[], connected: false };
  const [profileResponse, mediaResponse, storiesResponse] = await Promise.all([
    instagramGet<InstagramProfile>("me?fields=user_id,username,account_type,media_count"),
    instagramGet<{ data?: InstagramMedia[] }>("me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp&limit=24"),
    instagramGet<{ data?: InstagramMedia[] }>("me/stories?fields=id,media_type,media_url,thumbnail_url,permalink,timestamp&limit=10"),
  ]);
  return {
    profile: profileResponse,
    posts: mediaResponse?.data ?? [],
    stories: storiesResponse?.data ?? [],
    connected: Boolean(profileResponse),
  };
}
