import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { formatDate, getNewsArticle } from "@/lib/data";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = await getNewsArticle(slug);
  return article ? { title: article.title, description: article.excerpt } : { title: "Berita tidak ditemukan" };
}

export default async function NewsArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await getNewsArticle(slug);
  if (!article) notFound();
  return <article className="article-page"><Link className="back-link" href="/#kabar"><ArrowLeft size={14} /> Kembali ke kabar</Link><div className={`article-cover image-${"cover_color" in article ? article.cover_color ?? "orange" : "orange"}`} aria-hidden="true"><span className="image-sticker">KABAR<br />FTIK</span><span className="image-sun" /><span className="image-building" /><span className="image-person" /></div><div className="article-meta"><span>{article.category}</span><time dateTime={article.published_at}>{formatDate(article.published_at)}</time></div><h1>{article.title}</h1><p className="article-lead">{article.excerpt}</p><div className="article-body">{article.body.split("\n").filter(Boolean).map((paragraph: string, index: number) => <p key={`${index}-${paragraph.slice(0, 12)}`}>{paragraph}</p>)}</div><Link className="button button-dark" href="/aspirasi">Punya tanggapan? Sampaikan aspirasi <ArrowUpRight size={14} /></Link></article>;
}
