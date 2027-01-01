import {
	type BirthdayCharacterGroup,
	formatBirthdayDateLabel,
} from "@utils/birthdayHelper"
import { processImage } from "@utils/imageProcessor"
import { logger } from "@utils/logger"
import { fetchSchaleImageBuffer, getStudentImageUrl } from "@utils/schaledb"

function escapeXml(raw: string): string {
	return raw
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&apos;")
}

function getInitials(name: string): string {
	const parts = name.trim().split(/\s+/).filter(Boolean)
	if (parts.length === 0) return "BA"
	if (parts.length === 1) return (parts[0] ?? "B").slice(0, 2).toUpperCase()
	return `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`.toUpperCase()
}

function buildFallbackPortraitSvg(
	char: BirthdayCharacterGroup,
	width: number,
	height: number,
): Buffer {
	const initials = escapeXml(getInitials(char.displayName))
	const school = escapeXml(char.school)
	const svg = `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
		<defs>
			<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
				<stop offset="0%" stop-color="#1E1830"/>
				<stop offset="100%" stop-color="#361E3C"/>
			</linearGradient>
		</defs>
		<rect width="${width}" height="${height}" fill="url(#bg)"/>
		<circle cx="${Math.round(width / 2)}" cy="${Math.round(height * 0.42)}" r="${Math.round(Math.min(width, height) * 0.24)}" fill="none" stroke="#FF85B3" stroke-width="6" opacity="0.55"/>
		<text x="${Math.round(width / 2)}" y="${Math.round(height * 0.46)}" text-anchor="middle" font-family="DejaVu Sans, Arial, sans-serif" font-size="${Math.round(Math.min(width, height) * 0.16)}" font-weight="700" fill="#FFD4E5">${initials}</text>
		<text x="${Math.round(width / 2)}" y="${Math.round(height * 0.62)}" text-anchor="middle" font-family="DejaVu Sans, Arial, sans-serif" font-size="22" font-weight="600" fill="#B8B0CC">${school}</text>
	</svg>`
	return Buffer.from(svg)
}

async function fetchCharacterPortrait(
	char: BirthdayCharacterGroup,
): Promise<Buffer | null> {
	try {
		return await fetchSchaleImageBuffer([
			getStudentImageUrl(char.representativeStudentId, "collection"),
			getStudentImageUrl(char.representativeStudentId, "portrait"),
		])
	} catch (err) {
		logger.warn(
			"/utils/birthdayBanner.ts",
			`Failed fetching artwork for ${char.displayName} (${char.representativeStudentId}): ${err}`,
		)
		return null
	}
}

function buildSingleBannerOverlaySvg(
	char: BirthdayCharacterGroup,
	width: number,
	height: number,
	rewardPyroxenes: number,
): Buffer {
	const name = escapeXml(char.fullName.toUpperCase())
	const shortName = escapeXml(char.displayName)
	const school = escapeXml(char.school.toUpperCase())
	const dateLabel = escapeXml(
		formatBirthdayDateLabel(char.month, char.day).toUpperCase(),
	)
	const rewardText = escapeXml(
		`+${rewardPyroxenes.toLocaleString("en-US")} PYROXENES`,
	)
	const fontSize = name.length > 16 ? 44 : 56

	const svg = `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
		<defs>
			<linearGradient id="leftScrim" x1="0" y1="0" x2="1" y2="0">
				<stop offset="0%" stop-color="#0B0D14" stop-opacity="0.98"/>
				<stop offset="56%" stop-color="#0B0D14" stop-opacity="0.92"/>
				<stop offset="76%" stop-color="#141122" stop-opacity="0.35"/>
				<stop offset="100%" stop-color="#141122" stop-opacity="0.0"/>
			</linearGradient>
			<linearGradient id="pinkBar" x1="0" y1="0" x2="1" y2="0">
				<stop offset="0%" stop-color="#FF6FA5"/>
				<stop offset="100%" stop-color="#FFB8D4"/>
			</linearGradient>
		</defs>
		<rect x="0" y="0" width="${width}" height="${height}" fill="url(#leftScrim)"/>
		<!-- Sharp diagonal accent stripe matching Hoshino's Sharp Parallelogram System -->
		<polygon points="0,0 14,0 0,120" fill="#FF85B3"/>
		<polygon points="620,0 644,0 536,${height} 512,${height}" fill="#FF85B3" opacity="0.22"/>
		<polygon points="602,0 610,0 502,${height} 494,${height}" fill="#FF85B3" opacity="0.8"/>

		<!-- Decorative sparkle & halo motifs -->
		<circle cx="96" cy="96" r="4" fill="#FFD4E5" opacity="0.8"/>
		<circle cx="520" cy="118" r="3" fill="#FF85B3" opacity="0.75"/>
		<circle cx="480" cy="540" r="5" fill="#C4B5FD" opacity="0.7"/>
		<ellipse cx="56" cy="56" rx="28" ry="8" fill="none" stroke="#FF85B3" stroke-width="2" opacity="0.65" transform="rotate(-12 56 56)"/>

		<!-- Eyebrow pill -->
		<polygon points="68,118 338,118 326,156 56,156" fill="url(#pinkBar)"/>
		<text x="197" y="143" text-anchor="middle" font-family="DejaVu Sans, Arial, sans-serif" font-size="18" font-weight="700" letter-spacing="2" fill="#0B0D14">HAPPY BIRTHDAY</text>

		<!-- Date badge -->
		<polygon points="354,118 470,118 458,156 342,156" fill="#1E2030" stroke="#FF85B3" stroke-width="2"/>
		<text x="406" y="143" text-anchor="middle" font-family="DejaVu Sans, Arial, sans-serif" font-size="18" font-weight="700" letter-spacing="1.5" fill="#FFD4E5">${dateLabel}</text>

		<!-- Student name & school -->
		<text x="64" y="268" font-family="DejaVu Sans, Arial, sans-serif" font-size="${fontSize}" font-weight="800" fill="#FFFFFF">${name}</text>
		<rect x="64" y="294" width="120" height="5" fill="#FF85B3"/>
		<text x="64" y="336" font-family="DejaVu Sans, Arial, sans-serif" font-size="22" font-weight="600" letter-spacing="1.8" fill="#C4B5FD">${school}</text>

		<!-- Subtitle -->
		<text x="64" y="404" font-family="DejaVu Sans, Arial, sans-serif" font-size="22" fill="#D5D7E6">Wish ${shortName} a happy birthday today</text>
		<text x="64" y="434" font-family="DejaVu Sans, Arial, sans-serif" font-size="19" fill="#9CA3BF">Claim 1x per day · 06:00 / 12:00 / 18:00</text>

		<!-- Reward badge -->
		<polygon points="64,492 404,492 388,554 48,554" fill="#1F1930" stroke="#FF85B3" stroke-width="2.5"/>
		<text x="226" y="531" text-anchor="middle" font-family="DejaVu Sans, Arial, sans-serif" font-size="25" font-weight="800" letter-spacing="1" fill="#FFD4E5">${rewardText}</text>

		<!-- Bottom brand footer -->
		<rect x="0" y="${height - 8}" width="${width}" height="8" fill="url(#pinkBar)"/>
	</svg>`
	return Buffer.from(svg)
}

function buildMultiBannerOverlaySvg(params: {
	characters: readonly BirthdayCharacterGroup[]
	panelWidth: number
	width: number
	height: number
	rewardPyroxenes: number
}): Buffer {
	const { characters, panelWidth, width, height, rewardPyroxenes } = params
	const first = characters[0]
	const dateLabel = first
		? escapeXml(formatBirthdayDateLabel(first.month, first.day).toUpperCase())
		: "TODAY"
	const headerTitle =
		characters.length === 2
			? "DOUBLE STUDENT BIRTHDAY"
			: `${characters.length}× STUDENT BIRTHDAY CELEBRATION`
	const rewardTag = escapeXml(
		`+${rewardPyroxenes.toLocaleString("en-US")} PYRO EACH`,
	)

	const panelOverlays: string[] = []
	for (let i = 0; i < characters.length; i++) {
		const char = characters[i]
		if (!char) continue
		const x = i * panelWidth
		const cx = x + panelWidth / 2
		const displayName = escapeXml(char.fullName.toUpperCase())
		const school = escapeXml(char.school.toUpperCase())
		const nameSize = displayName.length > 16 ? 26 : 32

		// Slanted separator between neighboring student panels
		if (i > 0) {
			panelOverlays.push(
				`<polygon points="${x + 12},0 ${x + 22},0 ${x - 22},${height} ${x - 32},${height}" fill="#0B0D14" opacity="0.9"/>`,
				`<polygon points="${x + 15},0 ${x + 19},0 ${x - 25},${height} ${x - 29},${height}" fill="#FF85B3" opacity="0.92"/>`,
			)
		}

		// Bottom angled nameplate for each character panel
		const pad = 26
		const plateY = height - 122
		const plateW = panelWidth - pad * 2
		panelOverlays.push(
			`<polygon points="${x + pad + 10},${plateY} ${x + pad + plateW},${plateY} ${x + pad + plateW - 10},${plateY + 86} ${x + pad},${plateY + 86}" fill="#0B0D14" fill-opacity="0.88" stroke="#FF85B3" stroke-width="2"/>`,
			`<text x="${cx}" y="${plateY + 42}" text-anchor="middle" font-family="DejaVu Sans, Arial, sans-serif" font-size="${nameSize}" font-weight="800" fill="#FFFFFF">${displayName}</text>`,
			`<text x="${cx}" y="${plateY + 70}" text-anchor="middle" font-family="DejaVu Sans, Arial, sans-serif" font-size="16" font-weight="600" letter-spacing="1.4" fill="#C4B5FD">${school}</text>`,
		)
	}

	const svg = `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
		<defs>
			<linearGradient id="topScrim" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0%" stop-color="#0B0D14" stop-opacity="0.9"/>
				<stop offset="100%" stop-color="#0B0D14" stop-opacity="0"/>
			</linearGradient>
			<linearGradient id="bottomScrim" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0%" stop-color="#0B0D14" stop-opacity="0"/>
				<stop offset="100%" stop-color="#0B0D14" stop-opacity="0.92"/>
			</linearGradient>
			<linearGradient id="pinkBar" x1="0" y1="0" x2="1" y2="0">
				<stop offset="0%" stop-color="#FF6FA5"/>
				<stop offset="50%" stop-color="#FFB8D4"/>
				<stop offset="100%" stop-color="#C4B5FD"/>
			</linearGradient>
		</defs>

		<!-- Top & bottom readability scrims -->
		<rect x="0" y="0" width="${width}" height="150" fill="url(#topScrim)"/>
		<rect x="0" y="${height - 180}" width="${width}" height="180" fill="url(#bottomScrim)"/>

		${panelOverlays.join("\n")}

		<!-- Top announcement header ribbon -->
		<polygon points="36,24 446,24 434,68 24,68" fill="url(#pinkBar)"/>
		<text x="235" y="53" text-anchor="middle" font-family="DejaVu Sans, Arial, sans-serif" font-size="19" font-weight="800" letter-spacing="1.6" fill="#0B0D14">${escapeXml(headerTitle)}</text>

		<!-- Date & reward pills (top right) -->
		<polygon points="${width - 420},24 ${width - 280},24 ${width - 292},68 ${width - 432},68" fill="#1E2030" stroke="#FF85B3" stroke-width="2"/>
		<text x="${width - 356}" y="53" text-anchor="middle" font-family="DejaVu Sans, Arial, sans-serif" font-size="18" font-weight="700" fill="#FFD4E5">${dateLabel}</text>

		<polygon points="${width - 266},24 ${width - 26},24 ${width - 38},68 ${width - 278},68" fill="#1F1930" stroke="#FFB8D4" stroke-width="2"/>
		<text x="${width - 152}" y="53" text-anchor="middle" font-family="DejaVu Sans, Arial, sans-serif" font-size="18" font-weight="800" fill="#FFD4E5">${rewardTag}</text>

		<!-- Bottom accent strip -->
		<rect x="0" y="${height - 8}" width="${width}" height="8" fill="url(#pinkBar)"/>
	</svg>`
	return Buffer.from(svg)
}

/**
 * Generates a single dynamic birthday announcement banner image for 1, 2, or 3+ students.
 * - 1 student: `1200×630` editorial card with sharp parallelogram overlay
 * - 2 students: `1280×630` combined dual-panel card (e.g., Hina & Kisaki)
 * - 3+ students: widened horizontal strip (`520px × N`, capped at `2400px`) with slanted dividers
 *
 * Uses `processImage` so rendering works natively via `sharp` on VPS/desktop and falls back
 * cleanly to `jimp` + `@resvg/resvg-wasm` on Android `nodejs-mobile`.
 */
export async function generateBirthdayBanner(params: {
	characters: readonly BirthdayCharacterGroup[]
	rewardPyroxenes: number
}): Promise<Buffer | null> {
	const { characters, rewardPyroxenes } = params
	if (characters.length === 0) return null

	try {
		if (characters.length === 1) {
			const char = characters[0]!
			const width = 1200
			const height = 630
			const artWidth = 680

			const fetched = await fetchCharacterPortrait(char)
			const portraitRaw =
				fetched ?? buildFallbackPortraitSvg(char, artWidth, height)
			const resizedPortrait = await processImage(portraitRaw)
				.resize(artWidth, height, { fit: "cover", position: "top" })
				.png()
				.toBuffer()

			const overlaySvg = buildSingleBannerOverlaySvg(
				char,
				width,
				height,
				rewardPyroxenes,
			)

			return await processImage({
				create: {
					width,
					height,
					channels: 4,
					background: { r: 11, g: 13, b: 20, alpha: 1 },
				},
			})
				.composite([
					{ input: resizedPortrait, left: width - artWidth, top: 0 },
					{ input: overlaySvg, left: 0, top: 0 },
				])
				.jpeg({ quality: 88 })
				.toBuffer()
		}

		// 2 or 3+ students: single horizontal widened multi-character banner
		const count = characters.length
		const panelWidth =
			count === 2 ? 640 : Math.max(400, Math.min(540, Math.floor(2400 / count)))
		const width = panelWidth * count
		const height = 630

		const layers: { input: Buffer; left: number; top: number }[] = []
		const portraits = await Promise.all(
			characters.map((c) => fetchCharacterPortrait(c)),
		)

		for (let i = 0; i < count; i++) {
			const char = characters[i]!
			const raw =
				portraits[i] ?? buildFallbackPortraitSvg(char, panelWidth, height)
			const panelBuf = await processImage(raw)
				.resize(panelWidth, height, { fit: "cover", position: "top" })
				.png()
				.toBuffer()
			layers.push({ input: panelBuf, left: i * panelWidth, top: 0 })
		}

		const overlaySvg = buildMultiBannerOverlaySvg({
			characters,
			panelWidth,
			width,
			height,
			rewardPyroxenes,
		})
		layers.push({ input: overlaySvg, left: 0, top: 0 })

		return await processImage({
			create: {
				width,
				height,
				channels: 4,
				background: { r: 11, g: 13, b: 20, alpha: 1 },
			},
		})
			.composite(layers)
			.jpeg({ quality: 88 })
			.toBuffer()
	} catch (err) {
		logger.error(
			"/utils/birthdayBanner.ts",
			`Failed composing birthday banner for ${characters.length} student(s): ${err}`,
			err,
		)
		return null
	}
}
