import type { APIRoute, GetStaticPaths } from 'astro'
import { getCollection } from 'astro:content'
import { getSlug } from '../../utils/blog'
import { renderPageOgImage, type PageOgOptions } from '../../utils/og'

export const getStaticPaths: GetStaticPaths = async () => {
	const posts = await getCollection('posts')

	const postPaths = posts.map((post) => {
		const slug = getSlug(post.id)
		const date = new Date(post.data.publishedAt).toLocaleDateString('en-US', {
			year: 'numeric',
			month: 'long',
			day: 'numeric',
			timeZone: 'UTC',
		})

		const og: PageOgOptions = {
			windowTitle: `christse@portfolio ~/blog/${slug}`,
			command: `cat blog/${slug}.md`,
			title: post.data.title,
			description: post.data.description,
			date,
			tags: post.data.tags,
		}

		return {
			params: { slug: `blog/${slug}` },
			props: { og },
		}
	})

	const staticPagePaths: Array<{
		params: { slug: string }
		props: { og: PageOgOptions }
	}> = [
		{
			params: { slug: 'blog' },
			props: {
				og: {
					windowTitle: 'christse@portfolio ~/blog',
					command: 'ls ~/blog/',
					title: 'Blog',
					description:
						'Writing about frontend engineering, web performance, AI coding, and building for the web.',
				},
			},
		},
		{
			params: { slug: 'uses' },
			props: {
				og: {
					windowTitle: 'christse@portfolio ~/uses',
					command: 'man uses',
					title: 'Uses',
					description:
						'Hardware, editors, keyboards, audio gear, and software used daily by Chris Tse.',
				},
			},
		},
	]

	return [...staticPagePaths, ...postPaths]
}

export const GET: APIRoute = async ({ props }) => {
	const { og } = props as { og: PageOgOptions }
	const png = await renderPageOgImage(og)

	return new Response(new Uint8Array(png), {
		headers: {
			'Content-Type': 'image/png',
			'Cache-Control': 'public, max-age=31536000, immutable',
		},
	})
}
