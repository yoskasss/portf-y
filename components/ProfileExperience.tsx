"use client";

import Image from "next/image";
import { useState } from "react";
import { ExternalLink, MapPin, Code2, ShieldCheck, X, ChevronLeft, ChevronRight, Play, Camera, Sparkles, User } from "lucide-react";
import type { InstagramMedia, InstagramProfile } from "@/lib/instagram";

const instagramUrl = "https://www.instagram.com/enes.aksoy69/";
const profileBio = "Developer · Cybersecurity · Low-level & AI";

type Props = { instagram: { profile: InstagramProfile | null; posts: InstagramMedia[]; stories: InstagramMedia[]; connected: boolean } };

export function ProfileExperience({ instagram }: Props) {
  const [storyIndex, setStoryIndex] = useState<number | null>(null);
  const [tab, setTab] = useState<"posts" | "projects">("posts");
  const username = instagram.profile?.username || "enes.aksoy69";
  const stories = instagram.stories;
  const posts = instagram.posts;
  const story = storyIndex === null ? null : stories[storyIndex];
  const postImage = (post: InstagramMedia) => post.media_type === "VIDEO" ? post.thumbnail_url || post.media_url : post.media_url;

  return <main className="site-shell">
    <div className="topbar"><a href="#profile" className="brand"><span className="brand-mark"><Code2 size={17}/></span> enes<span className="brand-dot">.</span>dev</a><div className="topbar-right"><span className="status-dot"/> <span>Building things on the internet</span><a className="top-instagram" href={instagramUrl} target="_blank" rel="noreferrer"><Camera size={16}/> Instagram <ExternalLink size={13}/></a></div></div>

    <section className="profile-card" id="profile">
      <div className="banner"><Image src="/images/enes-banner.jpg" alt="Enes bir etkinlikte sahnede konuşma yaparken" fill priority sizes="(max-width: 900px) 100vw, 1000px"/><div className="banner-shade"/><span className="banner-tag"><Sparkles size={13}/> Personal corner</span></div>
      <div className="profile-main">
        <div className="avatar-wrap"><Image className="avatar" src="/images/enes-profile.jpg" alt="Enes Aksoy profil fotoğrafı" width={132} height={132} priority/><span className="avatar-online" title="Online presence"/></div>
        <div className="profile-actions"><a className="button button-primary" href={instagramUrl} target="_blank" rel="noreferrer"><Camera size={16}/> Follow on Instagram <ExternalLink size={14}/></a><a className="button button-ghost" href="mailto:contact@yoskass.dev">Contact</a></div>
        <div className="identity"><div className="identity-name-row"><h1>Enes Aksoy</h1><span className="verified" title="Personal portfolio"><ShieldCheck size={16}/></span></div><p className="username">@{username}</p><p className="bio">{profileBio}</p><div className="profile-meta"><span><MapPin size={14}/> Türkiye</span><a href="https://zekanet.com" target="_blank" rel="noreferrer">zekanet.com <ExternalLink size={12}/></a></div></div>
        <div className="stats"><div><strong>{instagram.profile?.media_count ?? (posts.length || "—")}</strong><span>posts</span></div><div><strong>{"—"}</strong><span>followers</span></div><div><strong>7+</strong><span>years coding</span></div></div>
        <div className="profile-divider"/>
        <div className="story-row"><button className="story-item" onClick={() => stories.length ? setStoryIndex(0) : window.open(instagramUrl, "_blank", "noopener,noreferrer")} aria-label="Instagram hikâyelerini aç"><span className="story-ring"><span className="story-inner"><Image src="/images/enes-profile.jpg" alt="" width={68} height={68}/></span></span><span>My stories</span></button>{stories.slice(1, 5).map((s, i) => <button className="story-item" key={s.id} onClick={() => setStoryIndex(i + 1)}><span className="story-ring"><span className="story-inner story-preview">{s.media_url ? <Image src={s.thumbnail_url || s.media_url} alt="" width={68} height={68} unoptimized/> : <Camera size={22}/>}</span></span><span>Story {i + 2}</span></button>)}{!stories.length && <p className="story-note">{instagram.connected ? "Şu anda aktif hikâye bulunamadı." : "Hikâyeler, Instagram API bağlantısı kurulduğunda otomatik görünür."}</p>}</div>
      </div>
    </section>

    <section className="content-card">
      <div className="content-heading"><div><span className="eyebrow">THE FEED</span><h2>Things I share<span className="brand-dot">.</span></h2></div><div className="feed-tabs"><button className={tab === "posts" ? "active" : ""} onClick={() => setTab("posts")}><Camera size={15}/> Posts</button><button className={tab === "projects" ? "active" : ""} onClick={() => setTab("projects")}><Code2 size={15}/> Projects</button></div></div>
      {tab === "posts" ? <>{posts.length ? <div className="post-grid">{posts.map((post) => <a className="post-tile" href={post.permalink || instagramUrl} key={post.id} target="_blank" rel="noreferrer" aria-label={post.caption || "Instagram gönderisini aç"}>{postImage(post) ? <Image src={postImage(post)!} alt={post.caption || "Instagram gönderisi"} fill sizes="(max-width: 600px) 50vw, (max-width: 900px) 33vw, 300px" unoptimized/> : <div className="post-placeholder"><Camera size={30}/><span>View on Instagram</span></div>}{post.media_type === "VIDEO" && <span className="media-type"><Play size={14} fill="currentColor"/></span>}<span className="post-overlay"><Camera size={18}/><span>{post.caption || "Instagram gönderisini görüntüle"}</span></span></a>)}</div> : <div className="empty-feed"><span className="empty-icon"><Camera size={25}/></span><h3>{instagram.connected ? "Henüz gönderi alınamadı" : "Instagram feed bağlantısı bekleniyor"}</h3><p>{instagram.connected ? "API erişim izinlerini ve hesabındaki gönderileri kontrol et." : "API erişimi yapılandırıldığında son gönderilerin burada otomatik listelenecek."}</p><a href={instagramUrl} target="_blank" rel="noreferrer" className="text-link">Instagram profilini aç <ExternalLink size={13}/></a></div>}</> : <div className="project-grid"><a href="https://zekanet.com" target="_blank" rel="noreferrer" className="project-tile"><span className="project-icon"><ShieldCheck size={21}/></span><span className="project-type">CYBERSECURITY</span><h3>ZekaNet</h3><p>Security tools, research and digital products.</p><span className="project-link">Visit project <ExternalLink size={13}/></span></a><a href="https://github.com/yoskasss" target="_blank" rel="noreferrer" className="project-tile"><span className="project-icon"><Code2 size={21}/></span><span className="project-type">OPEN SOURCE</span><h3>GitHub</h3><p>Low-level development, tools and experiments.</p><span className="project-link">Explore repositories <ExternalLink size={13}/></span></a><a href="https://violetos.site.je" target="_blank" rel="noreferrer" className="project-tile"><span className="project-icon"><Code2 size={21}/></span><span className="project-type">LOW LEVEL</span><h3>VioletOS</h3><p>An operating system built from scratch.</p><span className="project-link">Explore project <ExternalLink size={13}/></span></a></div>}
      <div className="feed-footer"><span>{instagram.connected ? "Instagram API connected" : "Personal portfolio · Instagram linked"}</span><a href={instagramUrl} target="_blank" rel="noreferrer">See all on Instagram <ExternalLink size={12}/></a></div>
    </section>

    <footer className="footer"><a className="brand" href="#profile"><span className="brand-mark"><Code2 size={15}/></span> enes<span className="brand-dot">.</span>dev</a><span>Made with curiosity <span className="brand-dot">♥</span> © {new Date().getFullYear()} Enes Aksoy</span><div className="footer-socials"><a href="https://github.com/yoskasss" aria-label="GitHub" target="_blank" rel="noreferrer"><Code2 size={16}/></a><a href="https://www.linkedin.com/in/enes-aksoy54/" aria-label="LinkedIn" target="_blank" rel="noreferrer"><User size={16}/></a><a href="https://youtube.com/@yoskasss" aria-label="YouTube" target="_blank" rel="noreferrer"><Play size={16}/></a></div></footer>

    {story && <div className="story-modal" role="dialog" aria-modal="true" aria-label="Instagram story" onClick={() => setStoryIndex(null)}><button className="story-close" onClick={() => setStoryIndex(null)} aria-label="Close story"><X size={22}/></button>{storyIndex! > 0 && <button className="story-nav story-prev" onClick={(e) => { e.stopPropagation(); setStoryIndex(Math.max(0, storyIndex! - 1)); }} aria-label="Previous story"><ChevronLeft/></button>}<div className="story-viewer" onClick={(e) => e.stopPropagation()}>{story.media_url && (story.media_type === "VIDEO" ? <video src={story.media_url} poster={story.thumbnail_url} controls autoPlay playsInline/> : <Image src={story.media_url} alt="Instagram story" fill sizes="420px" unoptimized/>)}<div className="story-progress"><span/></div><a className="story-open-instagram" href={story.permalink || instagramUrl} target="_blank" rel="noreferrer">Open on Instagram <ExternalLink size={13}/></a></div>{storyIndex! < stories.length - 1 && <button className="story-nav story-next" onClick={(e) => { e.stopPropagation(); setStoryIndex(Math.min(stories.length - 1, storyIndex! + 1)); }} aria-label="Next story"><ChevronRight/></button>}</div>}
  </main>;
}
