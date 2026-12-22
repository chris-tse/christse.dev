import * as Cloudflare from '@alchemy.run/cloudflare'
import * as Effect from 'effect/Effect'
import { HttpServerRequest } from 'effect/http/HttpServerRequest'
import * as HttpServerResponse from 'effect/http/HttpServerResponse'

export default Cloudflare.Worker(
	'ChristseDev',
	{
		main: './src/worker/index.ts',
		domain: 'christse.dev',
		assets: {
			directory: './dist',
			htmlHandling: 'auto-trailing-slash',
			runWorkerFirst: ['/health'],
		},
		dev: { port: 4322 },
	},
	Effect.succeed({
		fetch: Effect.gen(function* () {
			const request = yield* HttpServerRequest
			const pathname = new URL(request.url, 'http://localhost').pathname

			if (pathname === '/health') {
				return yield* HttpServerResponse.json({ ok: true })
			}

			return HttpServerResponse.text('Not found', { status: 404 })
		}),
	}),
)
