import fs from "node:fs"
import path from "node:path"

function findWorkspaceRoot(startDir: string): string {
	let current = path.resolve(startDir)
	while (true) {
		if (
			fs.existsSync(path.join(current, "docs")) &&
			fs.existsSync(path.join(current, "Hoshino-Backend"))
		) {
			return current
		}
		const parent = path.dirname(current)
		if (parent === current) {
			return path.resolve(startDir)
		}
		current = parent
	}
}

const WORKSPACE_ROOT = findWorkspaceRoot(process.cwd())
const DOCS_ROOT = path.join(WORKSPACE_ROOT, "docs")

function toPosix(p: string): string {
	return p.replace(/\\/g, "/")
}

function stripUriAndNormalize(raw: string): string {
	let cleaned = raw.trim()
	if (cleaned.startsWith("file:///")) {
		cleaned = decodeURIComponent(cleaned.slice("file:///".length))
	} else if (cleaned.startsWith("file://")) {
		cleaned = decodeURIComponent(cleaned.slice("file://".length))
	}
	// Fix malformed Windows prefix like C;// or C:\\
	cleaned = cleaned.replace(/^([a-zA-Z]);[\\/]+/, "$1:/")
	return cleaned
}

interface ResolvedResult {
	input: string
	kind: "wikilink" | "relative-link" | "absolute-path" | "workspace-path"
	exists: boolean
	absolutePath: string
	workspaceRelative: string
	obsidianWikilink: string | null
	relativeFromSource: string | null
	anchor: string | null
}

function resolveTarget(rawInput: string, fromFile?: string): ResolvedResult {
	let input = rawInput.trim()
	let anchor: string | null = null
	let kind: ResolvedResult["kind"] = "workspace-path"
	let absTarget = ""

	const fromAbs = fromFile
		? path.isAbsolute(fromFile)
			? path.resolve(fromFile)
			: path.resolve(WORKSPACE_ROOT, fromFile)
		: WORKSPACE_ROOT
	const fromDir =
		fs.existsSync(fromAbs) && fs.statSync(fromAbs).isDirectory()
			? fromAbs
			: path.dirname(fromAbs)

	// 1. Obsidian Wikilink: [[Subfolder/Note#Heading|Alias]]
	const wikiMatch = input.match(/^\[\[([^\]|#]+?)(?:\\)?(#[^\]|]+)?(?:\|[^\]]+)?\]\]$/)
	if (wikiMatch) {
		kind = "wikilink"
		const noteTarget = (wikiMatch[1] || "").replace(/\\$/, "").trim()
		anchor = wikiMatch[2] || null
		const withExt = noteTarget.endsWith(".md") ? noteTarget : `${noteTarget}.md`
		absTarget = path.resolve(DOCS_ROOT, withExt)
	} else {
		const cleaned = stripUriAndNormalize(input)
		const hashIdx = cleaned.indexOf("#")
		const pathPart = hashIdx >= 0 ? cleaned.slice(0, hashIdx) : cleaned
		anchor = hashIdx >= 0 ? cleaned.slice(hashIdx) : null

		if (/^[a-zA-Z]:[\\/]/.test(pathPart) || pathPart.startsWith("/")) {
			kind = "absolute-path"
			absTarget = path.resolve(pathPart)
		} else if (pathPart.startsWith("./") || pathPart.startsWith("../")) {
			kind = "relative-link"
			absTarget = path.resolve(fromDir, pathPart)
		} else {
			kind = "workspace-path"
			absTarget = path.resolve(WORKSPACE_ROOT, pathPart)
		}
	}

	const exists = fs.existsSync(absTarget)
	const workspaceRelative = toPosix(path.relative(WORKSPACE_ROOT, absTarget))
	let obsidianWikilink: string | null = null
	if (workspaceRelative.startsWith("docs/")) {
		obsidianWikilink = `[[${workspaceRelative.slice("docs/".length).replace(/\.md$/i, "")}${anchor || ""}]]`
	}

	const relativeFromSource = fromFile
		? (() => {
				const rel = toPosix(path.relative(fromDir, absTarget))
				return rel.startsWith(".") ? rel : `./${rel}`
			})()
		: null

	return {
		input: rawInput,
		kind,
		exists,
		absolutePath: absTarget,
		workspaceRelative,
		obsidianWikilink,
		relativeFromSource,
		anchor,
	}
}

function walkMarkdownFiles(dir: string): string[] {
	if (!fs.existsSync(dir)) return []
	return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
		const full = path.join(dir, entry.name)
		if (entry.isDirectory()) {
			return entry.name.startsWith(".") ? [] : walkMarkdownFiles(full)
		}
		return entry.name.endsWith(".md") ? [full] : []
	})
}

function auditDocs(): number {
	const files = walkMarkdownFiles(DOCS_ROOT)
	let totalWiki = 0
	let brokenWiki = 0
	let localPathWiki = 0
	let totalMdLinks = 0
	let brokenMdLinks = 0
	let absoluteUriLinks = 0

	for (const file of files) {
		const relFile = toPosix(path.relative(WORKSPACE_ROOT, file))
		const content = fs.readFileSync(file, "utf8")
		const strippedCode = content.replace(/```[\s\S]*?```/g, "").replace(/`[^`]*`/g, "")

		// 1. Check Obsidian Wikilinks
		for (const m of strippedCode.matchAll(/\[\[([^\]]+)\]\]/g)) {
			totalWiki++
			const inner = (m[1] || "").split("|")[0]?.split("#")[0]?.replace(/\\$/, "").trim() || ""
			if (inner.startsWith("./") || inner.startsWith("../")) {
				console.log(`LOCAL_PATH_IN_WIKILINK: ${relFile} -> [[${m[1]}]]`)
				localPathWiki++
			}
			const res = resolveTarget(`[[${m[1]}]]`, file)
			if (!res.exists) {
				console.log(`BROKEN_WIKILINK: ${relFile} -> [[${m[1]}]] (resolved: ${res.workspaceRelative})`)
				brokenWiki++
			}
		}

		// 2. Check Standard Markdown Links [label](target) (excluding wikilinks and web URLs)
		for (const m of strippedCode.matchAll(/(?<!!)\[([^\]]+)\]\(([^)]+)\)/g)) {
			const rawTarget = (m[2] || "").trim()
			if (/^(https?:|mailto:|vscode:|obsidian:|#)/i.test(rawTarget)) continue
			if (/^(file:\/\/|[a-zA-Z]:[\\/])/i.test(rawTarget)) {
				console.log(`ABSOLUTE_LOCAL_URI: ${relFile} -> ${rawTarget}`)
				absoluteUriLinks++
				continue
			}
			totalMdLinks++
			const pathOnly = rawTarget.split("#")[0]?.trim() || ""
			if (!pathOnly) continue
			const res = resolveTarget(pathOnly, file)
			if (!res.exists) {
				console.log(`BROKEN_MD_LINK: ${relFile} -> (${rawTarget}) -> ${res.workspaceRelative}`)
				brokenMdLinks++
			}
		}
	}

	console.log(
		JSON.stringify(
			{
				workspaceRoot: WORKSPACE_ROOT,
				docsFilesChecked: files.length,
				wikilinks: { total: totalWiki, broken: brokenWiki, invalidLocalPrefix: localPathWiki },
				markdownLinks: { total: totalMdLinks, broken: brokenMdLinks, forbiddenAbsoluteUris: absoluteUriLinks },
			},
			null,
			2,
		),
	)

	return brokenWiki + localPathWiki + brokenMdLinks + absoluteUriLinks > 0 ? 1 : 0
}

function getArg(flag: string): string | undefined {
	const idx = process.argv.indexOf(flag)
	if (idx >= 0 && idx + 1 < process.argv.length) return process.argv[idx + 1]
	return undefined
}

const args = process.argv.slice(2)
if (args.includes("--audit")) {
	process.exit(auditDocs())
}

if (args.includes("--link")) {
	const from = getArg("--from")
	const to = getArg("--to")
	if (!from || !to) {
		console.error("Usage: --link --from <doc_path> --to <target_path>")
		process.exit(1)
	}
	const resolvedTo = resolveTarget(to)
	const fromAbs = path.isAbsolute(from) ? from : path.resolve(WORKSPACE_ROOT, from)
	const rel = toPosix(path.relative(path.dirname(fromAbs), resolvedTo.absolutePath))
	const normalized = rel.startsWith(".") ? rel : `./${rel}`
	console.log(
		JSON.stringify(
			{
				from: toPosix(path.relative(WORKSPACE_ROOT, fromAbs)),
				to: resolvedTo.workspaceRelative,
				exists: resolvedTo.exists,
				markdownLink: normalized,
				obsidianWikilink: resolvedTo.obsidianWikilink,
			},
			null,
			2,
		),
	)
	process.exit(resolvedTo.exists ? 0 : 1)
}

const resolveArg = getArg("--resolve")
if (resolveArg) {
	const from = getArg("--from")
	console.log(JSON.stringify(resolveTarget(resolveArg, from), null, 2))
	process.exit(0)
}

console.log("Usage:")
console.log("  --resolve <path|wikilink|file://> [--from <containing_file>]")
console.log("  --link --from <doc_file> --to <target_file>")
console.log("  --audit")
