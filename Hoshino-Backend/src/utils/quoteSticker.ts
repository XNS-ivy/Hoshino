import { processImage } from "./imageProcessor"
import { logger } from "./logger"
import { makeSticker } from "./sticker"

export interface QuoteBubbleOptions {
	name: string
	text: string
	theme?: "dark" | "light"
	avatarBuffer?: Buffer | null
	timestampLabel?: string
	packname?: string
	publisher?: string
}

export interface BratStickerOptions {
	text: string
	inverted?: boolean
	packname?: string
	publisher?: string
}

const ACCENT_PALETTE = [
	"#22d3ee",
	"#a78bfa",
	"#f472b6",
	"#34d399",
	"#fbbf24",
	"#60a5fa",
	"#fb7185",
	"#2dd4bf",
]

/**
 * Strips XML-illegal control characters and escapes special XML/SVG entities cleanly.
 */
export function escapeXml(input: string): string {
	// Strip ASCII C0 control chars except tab/LF/CR without triggering control-regex lint rules
	let sanitized = ""
	for (let i = 0; i < input.length; i++) {
		const code = input.charCodeAt(i)
		if (code === 9 || code === 10 || code === 13 || code >= 32) {
			sanitized += input[i]
		}
	}
	return sanitized
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&#39;")
}

/**
 * Wraps multi-line input text to bounded character columns and line count for clean SVG layout.
 */
export function wrapTextLines(
	text: string,
	maxCharsPerLine: number,
	maxLines: number,
): string[] {
	const rawParagraphs = text.replace(/\r\n/g, "\n").trim().split("\n")
	const lines: string[] = []
	let truncated = false

	for (const para of rawParagraphs) {
		const cleanPara = para.trim()
		if (!cleanPara) {
			if (lines.length < maxLines) {
				lines.push("")
			}
			continue
		}

		const words = cleanPara.split(/\s+/)
		let currentLine = ""

		for (const rawWord of words) {
			// Split ultra-long unbroken strings (URLs, hashes)
			if (rawWord.length > maxCharsPerLine) {
				if (currentLine) {
					lines.push(currentLine)
					currentLine = ""
					if (lines.length >= maxLines) {
						truncated = true
						break
					}
				}
				let remaining = rawWord
				while (remaining.length > maxCharsPerLine) {
					lines.push(remaining.slice(0, maxCharsPerLine))
					remaining = remaining.slice(maxCharsPerLine)
					if (lines.length >= maxLines) {
						truncated = true
						break
					}
				}
				if (truncated) break
				currentLine = remaining
				continue
			}

			const candidate = currentLine ? `${currentLine} ${rawWord}` : rawWord
			if (candidate.length <= maxCharsPerLine) {
				currentLine = candidate
			} else {
				lines.push(currentLine)
				if (lines.length >= maxLines) {
					truncated = true
					currentLine = ""
					break
				}
				currentLine = rawWord
			}
		}

		if (truncated) break
		if (currentLine) {
			lines.push(currentLine)
			if (lines.length >= maxLines) {
				// Mark truncated only if more paragraphs remain
				const idx = rawParagraphs.indexOf(para)
				if (idx < rawParagraphs.length - 1) {
					truncated = true
				}
				break
			}
		}
	}

	if (lines.length === 0) {
		return ["..."]
	}

	const bounded = lines.slice(0, maxLines)
	if (truncated && bounded.length > 0) {
		const lastIdx = bounded.length - 1
		const last = bounded[lastIdx] || ""
		bounded[lastIdx] =
			last.length + 3 > maxCharsPerLine
				? `${last.slice(0, Math.max(1, maxCharsPerLine - 3))}...`
				: `${last}...`
	}

	return bounded
}

function pickAvatarAccentColor(name: string): string {
	let hash = 0
	for (let i = 0; i < name.length; i++) {
		hash = (hash * 31 + name.charCodeAt(i)) >>> 0
	}
	return ACCENT_PALETTE[hash % ACCENT_PALETTE.length] || "#22d3ee"
}

function extractInitials(name: string): string {
	const words = name
		.trim()
		.split(/\s+/)
		.filter((w) => w.length > 0)
	if (words.length === 0) return "?"
	if (words.length === 1) {
		return (words[0]?.slice(0, 2) || "?").toUpperCase()
	}
	return `${words[0]?.[0] || ""}${words[1]?.[0] || ""}`.toUpperCase()
}

async function buildCircularAvatarPng(
	avatarBuffer: Buffer,
	size: number,
): Promise<Buffer | null> {
	try {
		const maskSvg = Buffer.from(
			`<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="#ffffff"/></svg>`,
		)
		return await processImage(avatarBuffer)
			.resize(size, size, { fit: "cover" })
			.composite([{ input: maskSvg, blend: "dest-in" }])
			.png()
			.toBuffer()
	} catch (err) {
		logger.warn(
			"/utils/quoteSticker.ts",
			`Failed circular avatar mask crop, using initials fallback: ${err}`,
		)
		return null
	}
}

/**
 * Generates a WhatsApp-style Quote Chat Bubble WebP sticker using headless SVG + Sharp.
 */
export async function renderQuoteBubbleSticker(
	options: QuoteBubbleOptions,
): Promise<Buffer> {
	const canvasSize = 512
	const isLight = options.theme === "light"
	const displayName = options.name.trim().slice(0, 32) || "User"
	const accentColor = isLight ? "#0284c7" : pickAvatarAccentColor(displayName)
	const bubbleBg = isLight ? "#ffffff" : "#1f2c34"
	const bubbleBorder = isLight ? "#cbd5e1" : "#2c3d48"
	const bodyTextColor = isLight ? "#0f172a" : "#f8fafc"
	const timestampColor = isLight ? "#64748b" : "#94a3b8"

	const wrappedLines = wrapTextLines(options.text, 27, 10)
	const longestLineChars = Math.max(
		displayName.length,
		...wrappedLines.map((l) => l.length),
		8,
	)

	const avatarSize = 72
	const avatarX = 20
	const bubbleX = 110
	const bubbleWidth = Math.min(
		382,
		Math.max(210, Math.round(longestLineChars * 11.8 + 46)),
	)
	const lineHeight = 29
	const headerHeight = 36
	const verticalPadding = 34
	const footerHeight = 22
	const bubbleHeight = Math.min(
		440,
		headerHeight +
			wrappedLines.length * lineHeight +
			verticalPadding +
			footerHeight,
	)

	const bubbleY = Math.round((canvasSize - bubbleHeight) / 2)
	const avatarY = bubbleY + bubbleHeight - avatarSize
	const timestampText =
		options.timestampLabel ||
		new Date().toLocaleTimeString("en-GB", {
			hour: "2-digit",
			minute: "2-digit",
		})

	const textElements = wrappedLines
		.map((line, index) => {
			const y = bubbleY + 58 + index * lineHeight
			return `<text x="${bubbleX + 22}" y="${y}" font-family="Arial, 'DejaVu Sans', 'Liberation Sans', sans-serif" font-size="21" font-weight="500" fill="${bodyTextColor}">${escapeXml(line || " ")}</text>`
		})
		.join("\n")

	const tailX = bubbleX
	const tailBottomY = bubbleY + bubbleHeight - 12
	const tailSvg = `<polygon points="${tailX},${tailBottomY - 18} ${tailX - 16},${tailBottomY} ${tailX + 2},${tailBottomY}" fill="${bubbleBg}" />`

	const circularAvatar = options.avatarBuffer
		? await buildCircularAvatarPng(options.avatarBuffer, avatarSize)
		: null

	const fallbackAvatarSvg = circularAvatar
		? ""
		: `<circle cx="${avatarX + avatarSize / 2}" cy="${avatarY + avatarSize / 2}" r="${avatarSize / 2}" fill="${accentColor}" />
<text x="${avatarX + avatarSize / 2}" y="${avatarY + avatarSize / 2 + 8}" text-anchor="middle" font-family="Arial, 'DejaVu Sans', 'Liberation Sans', sans-serif" font-size="26" font-weight="700" fill="#0f172a">${escapeXml(extractInitials(displayName))}</text>`

	const svg = `
<svg width="${canvasSize}" height="${canvasSize}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <filter id="bubbleShadow" x="-10%" y="-10%" width="130%" height="130%">
      <feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#000000" flood-opacity="0.35" />
    </filter>
  </defs>
  ${fallbackAvatarSvg}
  <g filter="url(#bubbleShadow)">
    <rect x="${bubbleX}" y="${bubbleY}" width="${bubbleWidth}" height="${bubbleHeight}" rx="22" ry="22" fill="${bubbleBg}" stroke="${bubbleBorder}" stroke-width="1.5" />
    ${tailSvg}
  </g>
  <text x="${bubbleX + 22}" y="${bubbleY + 30}" font-family="Arial, 'DejaVu Sans', 'Liberation Sans', sans-serif" font-size="19" font-weight="700" fill="${accentColor}">${escapeXml(displayName)}</text>
  ${textElements}
  <text x="${bubbleX + bubbleWidth - 18}" y="${bubbleY + bubbleHeight - 13}" text-anchor="end" font-family="Arial, 'DejaVu Sans', 'Liberation Sans', sans-serif" font-size="13.5" font-weight="500" fill="${timestampColor}">${escapeXml(timestampText)}</text>
</svg>`.trim()

	const baseImg = processImage(Buffer.from(svg)).png()
	const rasterized = circularAvatar
		? await baseImg
				.composite([{ input: circularAvatar, left: avatarX, top: avatarY }])
				.png()
				.toBuffer()
		: await baseImg.toBuffer()

	return await makeSticker(rasterized, {
		fit: "contain",
		lossless: true,
		packname: options.packname || "Hoshino Quote",
		publisher: options.publisher || displayName,
	})
}

/**
 * Generates an iconic Brat-style minimalist typography WebP sticker via headless SVG + Sharp.
 */
export async function renderBratSticker(
	options: BratStickerOptions,
): Promise<Buffer> {
	const canvasSize = 512
	const cleanText = options.text.trim() || "brat"
	const bgColor = options.inverted ? "#0f1115" : "#ffffff"
	const fgColor = options.inverted ? "#f8fafc" : "#09090b"

	// Adaptive typography sizing based on input length
	const len = cleanText.length
	const fontSize =
		len <= 12 ? 76 : len <= 28 ? 60 : len <= 60 ? 48 : len <= 110 ? 39 : 32
	const charsPerLine = Math.max(8, Math.floor(420 / (fontSize * 0.56)))
	const lines = wrapTextLines(cleanText, charsPerLine, 8)
	const lineHeight = Math.round(fontSize * 1.16)
	const blockHeight = lines.length * lineHeight
	const startY = Math.round((canvasSize - blockHeight) / 2 + fontSize * 0.85)

	const textLinesSvg = lines
		.map((line, i) => {
			const y = startY + i * lineHeight
			return `<text x="${canvasSize / 2}" y="${y}" text-anchor="middle" letter-spacing="-1.2" font-family="Arial, 'Helvetica Neue', 'Liberation Sans', sans-serif" font-size="${fontSize}" font-weight="600" fill="${fgColor}">${escapeXml(line || " ")}</text>`
		})
		.join("\n")

	const svg = `
<svg width="${canvasSize}" height="${canvasSize}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${canvasSize}" height="${canvasSize}" fill="${bgColor}" />
  ${textLinesSvg}
</svg>`.trim()

	// Slight 0.65px Gaussian blur recreates the signature low-fi printed Brat aesthetic cleanly
	const pngBuffer = await processImage(Buffer.from(svg))
		.blur(0.65)
		.png()
		.toBuffer()

	return await makeSticker(pngBuffer, {
		fit: "cover",
		quality: 92,
		packname: options.packname || "Hoshino Brat",
		publisher: options.publisher || "Hoshino",
	})
}
