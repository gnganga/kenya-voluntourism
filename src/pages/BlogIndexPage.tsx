import { Link, useLoaderData } from 'react-router-dom'
import { PageSeo } from '../components/PageSeo'
import { fetchBlogPosts } from '../lib/content'
import type { BlogPost } from '../types/content'

export async function blogIndexLoader(): Promise<{ posts: BlogPost[] }> {
  const posts = await fetchBlogPosts()
  return { posts }
}

export function BlogIndexPage() {
  const { posts } = useLoaderData() as { posts: BlogPost[] }

  return (
    <>
      <PageSeo
        title="Blog & guides"
        description="Kenya voluntourism stories, ethical volunteering tips, Nairobi first weeks, Mara weekends, and coast add-ons—with real questions from future volunteers."
        path="/blog"
      />
      <div className="layout-container">
      <header className="page-header">
        <h1 className="page-title">Blog</h1>
        <p className="page-lead">
          Practical guides for thoughtful travelers—plus the comment-thread
          chaos we actually get in the inbox.
        </p>
      </header>
      <ul className="blog-list">
        {posts.map((p) => (
          <li key={p.id}>
            <article className="blog-card">
              <h2>
                <Link to={`/blog/${p.slug}`}>{p.title}</Link>
              </h2>
              {p.publishedAt ? (
                <time
                  className="blog-card-date"
                  dateTime={p.publishedAt}
                >
                  {new Date(p.publishedAt).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })}
                </time>
              ) : null}
              {p.excerpt ? <p>{p.excerpt}</p> : null}
              <Link to={`/blog/${p.slug}`} className="read-more">
                Read more
              </Link>
            </article>
          </li>
        ))}
      </ul>
      </div>
    </>
  )
}
