import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { Renderer } from 'takumi-js/node'

const OG_WIDTH = 1200
const OG_HEIGHT = 630

const FONT_WEIGHTS = [400, 500, 600, 700, 800] as const

let rendererPromise: Promise<Renderer> | undefined

async function getRenderer(): Promise<Renderer> {
	if (!rendererPromise) {
		rendererPromise = (async () => {
			const require = createRequire(import.meta.url)
			const renderer = new Renderer()

			await Promise.all(
				FONT_WEIGHTS.map(async (weight) => {
					const fontPath = require.resolve(
						`@fontsource/jetbrains-mono/files/jetbrains-mono-latin-${weight}-normal.woff2`,
					)
					const data = await readFile(fontPath)
					await renderer.registerFont({
						name: 'JetBrains Mono',
						data,
						weight,
						style: 'normal',
						generic: 'monospace',
					})
				}),
			)

			return renderer
		})()
	}

	return rendererPromise
}

function escapeHtml(value: string): string {
	return value
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&#39;')
}

const COLOR_BLOCKS = [
	'#22283a',
	'#ff5f56',
	'#ffbd2e',
	'#27c93f',
	'#59c2ff',
	'#d2a8ff',
	'#e5b567',
	'#e6e1cf',
]

function renderColorBlocksHtml(): string {
	const blocks = COLOR_BLOCKS.map(
		(color) => `<div class="cb" style="background:${color};"></div>`,
	).join('')
	return `<div class="color-blocks">${blocks}</div>`
}

const BASE_CSS = `
* {
	box-sizing: border-box;
	margin: 0;
	padding: 0;
}

.canvas {
	width: 1200px;
	height: 630px;
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 44px;
	background: #0c0e14;
	background-image:
		radial-gradient(circle at 18% 15%, rgba(57, 255, 20, 0.08), transparent 45%),
		radial-gradient(circle at 85% 88%, rgba(89, 194, 255, 0.09), transparent 45%);
	font-family: 'JetBrains Mono', monospace;
	color: #b3b1ad;
}

.window {
	width: 100%;
	height: 100%;
	display: flex;
	flex-direction: column;
	background: #10131a;
	border: 1.5px solid #22283a;
	border-radius: 14px;
	overflow: hidden;
	box-shadow: 0 24px 64px rgba(0, 0, 0, 0.55);
}

.bar {
	height: 52px;
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 0 24px;
	background: #181c27;
	border-bottom: 1px solid #22283a;
	flex-shrink: 0;
}

.bar-left {
	display: flex;
	align-items: center;
	gap: 16px;
	min-width: 0;
	flex: 1;
	margin-right: 24px;
}

.dots {
	display: flex;
	align-items: center;
	gap: 9px;
	flex-shrink: 0;
}

.dot {
	width: 13px;
	height: 13px;
	border-radius: 9999px;
}

.dot-red { background: #ff5f56; }
.dot-yellow { background: #ffbd2e; }
.dot-green { background: #27c93f; }

.bar-title {
	font-size: 16px;
	font-weight: 500;
	color: #7c8696;
	letter-spacing: 0.02em;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

.bar-domain {
	font-size: 15px;
	font-weight: 600;
	color: #59c2ff;
	flex-shrink: 0;
}

.body {
	flex: 1;
	display: flex;
	flex-direction: column;
	justify-content: space-between;
	padding: 36px 44px 32px;
}

.cmd-line {
	display: flex;
	align-items: center;
	gap: 12px;
	font-size: 20px;
	font-weight: 500;
	color: #7c8696;
}

.prompt {
	color: #39ff14;
	font-weight: 700;
}

.cmd-text {
	color: #e6e1cf;
}

.footer {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding-top: 20px;
	border-top: 1px solid #22283a;
}

.identity {
	display: flex;
	align-items: center;
	font-size: 18px;
	font-weight: 700;
}

.id-user { color: #59c2ff; }
.id-at { color: #7c8696; }
.id-host { color: #7ee787; }

.color-blocks {
	display: flex;
	align-items: center;
	gap: 6px;
}

.cb {
	width: 24px;
	height: 14px;
	border-radius: 3px;
}

/* Home layout */
.home-main {
	display: flex;
	flex-direction: column;
	gap: 26px;
}

.home-header {
	display: flex;
	flex-direction: column;
	gap: 10px;
}

.home-name-row {
	display: flex;
	align-items: center;
	gap: 16px;
}

.home-name {
	font-size: 66px;
	font-weight: 800;
	color: #e6e1cf;
	letter-spacing: -0.02em;
	line-height: 1.05;
}

.cursor {
	width: 26px;
	height: 54px;
	background: #39ff14;
	border-radius: 3px;
}

.home-role {
	font-size: 24px;
	font-weight: 600;
	color: #59c2ff;
}

.info-grid {
	display: flex;
	flex-direction: column;
	gap: 8px;
	padding: 18px 22px;
	background: #141822;
	border: 1px solid #22283a;
	border-left: 3px solid #39ff14;
	border-radius: 6px;
}

.info-row {
	display: flex;
	align-items: baseline;
	gap: 12px;
	font-size: 18px;
	line-height: 1.4;
}

.info-key {
	color: #59c2ff;
	font-weight: 600;
	width: 88px;
	flex-shrink: 0;
}

.info-sep {
	color: #7c8696;
}

.info-value {
	color: #e6e1cf;
}

/* Page & Blog layout */
.page-main {
	display: flex;
	flex-direction: column;
	gap: 20px;
}

.page-title {
	font-weight: 800;
	color: #e6e1cf;
	line-height: 1.18;
	letter-spacing: -0.02em;
}

.page-desc {
	font-size: 22px;
	font-weight: 400;
	color: #b3b1ad;
	line-height: 1.5;
	max-width: 960px;
}

.meta-strip {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 12px 24px;
}

.meta-item {
	display: flex;
	align-items: center;
	gap: 8px;
	font-size: 17px;
	color: #b3b1ad;
}

.meta-label {
	color: #59c2ff;
	font-weight: 600;
}

.tags {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 10px;
}

.tag {
	font-size: 16px;
	font-weight: 500;
	color: #d2a8ff;
	background: #1c1428;
	border: 1px solid #2d1f42;
	padding: 4px 12px;
	border-radius: 5px;
}
`

function wrapWindowHtml(options: {
	windowTitle: string
	command: string
	bodyHtml: string
}): string {
	return `
<div class="canvas">
	<div class="window">
		<div class="bar">
			<div class="bar-left">
				<div class="dots">
					<div class="dot dot-red"></div>
					<div class="dot dot-yellow"></div>
					<div class="dot dot-green"></div>
				</div>
				<div class="bar-title">${escapeHtml(options.windowTitle)}</div>
			</div>
			<div class="bar-domain">christse.dev</div>
		</div>
		<div class="body">
			<div class="cmd-line">
				<span class="prompt">$</span>
				<span class="cmd-text">${escapeHtml(options.command)}</span>
			</div>
			${options.bodyHtml}
			<div class="footer">
				<div class="identity">
					<span class="id-user">christse</span>
					<span class="id-at">@</span>
					<span class="id-host">portfolio</span>
				</div>
				${renderColorBlocksHtml()}
			</div>
		</div>
	</div>
</div>`
}

async function renderHtmlToPng(html: string): Promise<Uint8Array> {
	const renderer = await getRenderer()
	const buffer = await renderer.render(html, {
		width: OG_WIDTH,
		height: OG_HEIGHT,
		format: 'png',
		css: [BASE_CSS],
		fontFamilies: ['JetBrains Mono'],
	})
	return new Uint8Array(buffer)
}

export async function renderHomeOgImage(): Promise<Uint8Array> {
	const infoRows = [
		{ key: 'stack', value: 'TypeScript, React, Next.js, Node.js, GraphQL' },
		{
			key: 'focus',
			value: 'Architecture, Performance, Experimentation & Design Systems',
		},
		{ key: 'ai', value: 'Agentic Workflows, Code Review & Design-to-Code' },
	]

	const rowsHtml = infoRows
		.map(
			({ key, value }) => `
			<div class="info-row">
				<span class="info-key">${escapeHtml(key)}</span>
				<span class="info-sep">:</span>
				<span class="info-value">${escapeHtml(value)}</span>
			</div>`,
		)
		.join('')

	const html = wrapWindowHtml({
		windowTitle: 'christse@portfolio ~',
		command: 'profilefetch',
		bodyHtml: `
			<div class="home-main">
				<div class="home-header">
					<div class="home-name-row">
						<div class="home-name">Chris Tse</div>
						<div class="cursor"></div>
					</div>
					<div class="home-role">Software Engineer · Frontend, Product &amp; Developer Enablement</div>
				</div>
				<div class="info-grid">
					${rowsHtml}
				</div>
			</div>`,
	})

	return renderHtmlToPng(html)
}

export interface PageOgOptions {
	windowTitle: string
	command: string
	title: string
	description?: string
	date?: string
	tags?: string[]
}

function getTitleFontSize(title: string): number {
	if (title.length > 56) return 40
	if (title.length > 38) return 46
	return 54
}

export async function renderPageOgImage(
	options: PageOgOptions,
): Promise<Uint8Array> {
	const titleSize = getTitleFontSize(options.title)

	const descHtml = options.description
		? `<div class="page-desc">${escapeHtml(options.description)}</div>`
		: ''

	const metaItems: string[] = []
	if (options.date) {
		metaItems.push(`
			<div class="meta-item">
				<span class="meta-label">date:</span>
				<span>${escapeHtml(options.date)}</span>
			</div>`)
	}
	if (options.date) {
		metaItems.push(`
			<div class="meta-item">
				<span class="meta-label">author:</span>
				<span>Chris Tse</span>
			</div>`)
	}

	const metaHtml =
		metaItems.length > 0
			? `<div class="meta-strip">${metaItems.join('')}</div>`
			: ''

	const tags = (options.tags ?? []).slice(0, 5)
	const tagsHtml =
		tags.length > 0
			? `<div class="tags">${tags.map((tag) => `<span class="tag">#${escapeHtml(tag)}</span>`).join('')}</div>`
			: ''

	const html = wrapWindowHtml({
		windowTitle: options.windowTitle,
		command: options.command,
		bodyHtml: `
			<div class="page-main">
				<div class="page-title" style="font-size:${titleSize}px;">${escapeHtml(options.title)}</div>
				${descHtml}
				${metaHtml}
				${tagsHtml}
			</div>`,
	})

	return renderHtmlToPng(html)
}
