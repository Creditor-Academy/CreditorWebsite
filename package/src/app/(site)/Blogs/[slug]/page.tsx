import { notFound } from "next/navigation";
import { Metadata } from "next";
import BlogDetail from "@/app/components/Blogs/BlogDetail";
import { getJournalPostBySlug, getAllJournalSlugs, type JournalPost } from "@/lib/journalPosts";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://creditoracademy.com";

const MONTHS: Record<string, string> = {
  January: "01",
  February: "02",
  March: "03",
  April: "04",
  May: "05",
  June: "06",
  July: "07",
  August: "08",
  September: "09",
  October: "10",
  November: "11",
  December: "12",
};

/** "November 10, 2026" → "2026-11-10". Falls back to the original string. */
function journalDateToIso(date: string): string {
  const match = date.match(/^([A-Za-z]+)\s+(\d{1,2}),\s*(\d{4})$/);
  if (!match) return date;
  const month = MONTHS[match[1]];
  if (!month) return date;
  return `${match[3]}-${month}-${match[2].padStart(2, "0")}`;
}

function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

const FAQ_SCHEMA_SLUGS = new Set([
  "private-business-vs-traditional-business",
  "business-trust-explained",
]);

/** Pulls the visible FAQ heading/answer pairs so FAQPage JSON-LD matches the page text. */
function extractVisibleFaq(content: string[]): { question: string; answer: string }[] {
  const start = content.findIndex((block) => block.trim() === "## Frequently Asked Questions");
  if (start === -1) return [];

  const faqs: { question: string; answer: string }[] = [];
  let index = start + 1;

  while (index < content.length) {
    const block = content[index].trim();
    if (block.startsWith("## ")) break;

    if (block.startsWith("### ")) {
      const question = block.slice(4).trim();
      const parts: string[] = [];
      index += 1;
      while (index < content.length) {
        const next = content[index].trim();
        if (next.startsWith("### ") || next.startsWith("## ")) break;
        const isNote = next.startsWith("*") && next.endsWith("*") && !next.startsWith("**");
        if (next && !isNote) parts.push(next);
        index += 1;
      }
      if (question && parts.length > 0) {
        faqs.push({ question, answer: parts.join(" ") });
      }
      continue;
    }

    index += 1;
  }

  return faqs;
}

/** FAQ blocks are `**Question?** Answer` lines after a `## FAQ` heading, same as the journal posts. */
function faqItemsFromContent(content: string[]): { question: string; answer: string }[] {
  const start = content.findIndex((block) => block.trim() === "## FAQ");
  if (start < 0) return [];

  const items: { question: string; answer: string }[] = [];
  for (const block of content.slice(start + 1)) {
    const trimmed = block.trim();
    if (trimmed.startsWith("## ")) break;
    const match = trimmed.match(/^\*\*(.+?\?)\*\*\s+(.+)$/);
    if (!match) continue;
    items.push({ question: match[1].trim(), answer: match[2].trim() });
  }
  return items;
}

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return getAllJournalSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getJournalPostBySlug(slug);

  if (!post) {
    // Unknown slug: the page shows "Journal Not Found". Keep it out of Google's index.
    return { title: "Journal Not Found | Creditor", robots: { index: false, follow: true } };
  }

  return {
    title: post.metaTitle,
    description: post.metaDescription,
    keywords: post.keywords.split(",").map((keyword) => keyword.trim()),
    alternates: {
      canonical: `${siteUrl}/Blogs/${post.slug}`,
    },
    openGraph: {
      title: post.metaTitle,
      description: post.metaDescription,
      url: `${siteUrl}/Blogs/${post.slug}`,
      type: "article",
      images: [
        {
          url: post.image.startsWith("http") ? post.image : `${siteUrl}${post.image}`,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: post.metaTitle,
      description: post.metaDescription,
      images: [
        post.image.startsWith("http") ? post.image : `${siteUrl}${post.image}`,
      ],
    },
  };
}

export default async function JournalPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = getJournalPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const pageUrl = `${siteUrl}/Blogs/${post.slug}`;
  const imageUrl = post.image.startsWith("http") ? post.image : `${siteUrl}${post.image}`;
  const published = journalDateToIso(post.date);
  const includeFaqSchema = FAQ_SCHEMA_SLUGS.has(post.slug);

  const articleLd = {
    "@context": "https://schema.org",
    "@type": includeFaqSchema ? ["Article", "BlogPosting"] : "Article",
    headline: post.title,
    description: post.description,
    image: imageUrl,
    datePublished: published,
    dateModified: published,
    author: {
      "@type": "Organization",
      name: "Creditor Academy",
    },
    publisher: {
      "@type": "Organization",
      name: "Creditor Academy",
      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}/images/logo/creditor-academy-header-logo.png`,
      },
    },
    mainEntityOfPage: pageUrl,
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: siteUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Blogs",
        item: `${siteUrl}/Blogs`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: post.title,
        item: pageUrl,
      },
    ],
  };

  // Both FAQ formats are supported: `### Question` headings under "## Frequently Asked Questions"
  // (journal rewrites) and `**Question?** Answer` lines under "## FAQ".
  const faqEntries = [
    ...(includeFaqSchema ? extractVisibleFaq(post.content) : []),
    ...faqItemsFromContent(post.content),
  ];
  const faqLd =
    faqEntries.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqEntries.map((entry) => ({
            "@type": "Question",
            name: entry.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: entry.answer,
            },
          })),
        }
      : null;

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(articleLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbLd) }} />
      {faqLd ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faqLd) }} />
      ) : null}
      <BlogDetail post={journalPostForDetail(post)} />
    </main>
  );
}

/**
 * BlogDetail renders category, title, date, read time, image and content.
 * The other post fields stay in the document head and JSON-LD above, and are
 * not copied into the client component payload.
 */
function journalPostForDetail(post: JournalPost): JournalPost {
  return {
    category: post.category,
    title: post.title,
    date: post.date,
    readTime: post.readTime,
    image: post.image,
    content: post.content,
  } as JournalPost;
}
