import * as Cloudflare from '@alchemy.run/cloudflare'
import * as Alchemy from 'alchemy'
import * as Command from 'alchemy/Command'
import * as Effect from 'effect/Effect'
import ChristseDev from './src/worker/index.ts'

const SiteBuild = Command.Build('SiteBuild', {
	command: 'bun run build',
	env: { NODE_ENV: 'production' },
	outdir: 'dist',
	memo: {
		include: [
			'astro.config.mjs',
			'public/**',
			'src/**',
			'package.json',
			'bun.lock',
		],
		exclude: ['src/worker/**'],
	},
})

export default Alchemy.Stack(
	'christse-dev',
	{
		providers: Cloudflare.providers(),
		state: Cloudflare.state(),
	},
	Effect.gen(function* () {
		yield* SiteBuild
		const worker = yield* ChristseDev

		return {
			url: worker.url,
		}
	}),
)
