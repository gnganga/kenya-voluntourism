import { Link, useLoaderData } from 'react-router-dom'
import { BlogCommentSection } from '../components/BlogCommentSection'
import { MarkdownContent } from '../components/MarkdownContent'
import { PageSeo } from '../components/PageSeo'
import {
  fetchApprovedBlogComments,
  fetchBlogPostBySlug,
} from '../lib/content'
import type { BlogCommentPublic, BlogPost } from '../types/content'

export async function blogPostLoader({
  params,
}: {
  params: { slug?: string }
}): Promise<{ post: BlogPost; comments: BlogCommentPublic[] }> {
  const slug = params.slug
  if (!slug) throw new Response('Not found', { status: 404 })
  const post = await fetchBlogPostBySlug(slug)
  if (!post) throw new Response('Not found', { status: 404 })
  const comments = await fetchApprovedBlogComments(post.id)
  return { post, comments }
}

export function BlogPostPage() {
  const { post, comments } = useLoaderData() as {
    post: BlogPost
    comments: BlogCommentPublic[]
  }
  const slug = post.slug
  const title = post.seoTitle || post.title || 'Article'

  return (
    <>
      <PageSeo
        title={title}
        description={post.seoDescription || post.excerpt || ''}
        path={`/blog/${slug}`}
      />
      <div className="layout-container">
      <article className="page prose blog-post-page">
        <p className="breadcrumb">
          <Link to="/blog">Blog</Link>
        </p>
        <h1>{post.title}</h1>
        {post.publishedAt ? (
          <p className="muted">
            <time dateTime={post.publishedAt}>
              {new Date(post.publishedAt).toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </time>
          </p>
        ) : null}
        <MarkdownContent
          markdown={post.bodyMarkdown}
          className="blog-post-markdown"
        />
        <BlogCommentSection
          key={post.id}
          blogPostId={post.id}
          initialComments={comments}
        />
      </article>
      </div>
    </>
  )
}
