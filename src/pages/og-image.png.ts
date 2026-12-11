import type { APIRoute } from 'astro'
import { renderHomeOgImage } from '../utils/og'

export const GET: APIRoute = async () => {
	const png = await renderHomeOgImage()

	return new Response(new Uint8Array(png), {
		headers: {
			'Content-Type': 'image/png',
			'Cache-Control': 'public, max-age=31536000, immutable',
		},
	})
}
