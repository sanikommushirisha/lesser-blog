import { useEffect } from 'react'
import { openChatSoon } from '../../../shared/intercom-chat'

export interface PostContext {
  title: string
  slug: string
  category?: string
}

/**
 * Blog-post Messenger: opens by itself 5s after the sign-up pop-up is closed or
 * filled (5s into the post when there is none), with "I'm reading <title> and I
 * have a question: " typed in. Nothing is sent: the reader finishes the sentence
 * and presses send. Post title, slug and category show in the Intercom inbox.
 */
export function useIntercomForPost(post: PostContext | null) {
  const title = post?.title
  const slug = post?.slug
  const category = post?.category
  useEffect(() => {
    if (!title || !slug) return
    return openChatSoon(`I'm reading "${title}" and I have a question: `, {
      blog_post_title: title,
      blog_post_slug: slug,
      ...(category ? { blog_post_category: category } : {}),
    })
  }, [title, slug, category])
}
