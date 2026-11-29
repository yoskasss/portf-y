import { redirect } from "next/navigation";

const SPOTIFY_URL =
  "https://open.spotify.com/user/31osbnt6g7mwvlh4qjlvr6nriepq?si=f1230e9b34bf4d4f";

export const metadata = {
  title: "Spotify",
  robots: { index: false, follow: false },
};

// Hidden route: not linked anywhere on the home page, only redirects.
export default function SpotifyRedirect() {
  redirect(SPOTIFY_URL);
}
