import {
	CookieConflictError,
	CookieNotFoundError,
	CookieValidationError,
	createCookie,
	deleteCookie,
	listCookies,
	readCookie,
	updateCookie,
} from "@utils/cookies"
import { logger } from "@utils/logger"
import { Elysia, t } from "elysia"

function mapCookieErrorStatus(error: unknown): 400 | 404 | 409 | 500 {
	if (error instanceof CookieValidationError) return 400
	if (error instanceof CookieNotFoundError) return 404
	if (error instanceof CookieConflictError) return 409
	return 500
}

export const cookieRoutes = new Elysia({ prefix: "/api/cookies" })
	// GET /api/cookies - List all *-cookie.txt files with metadata (tokens omitted)
	.get("/", async ({ set }) => {
		try {
			const cookies = await listCookies()
			return {
				success: true,
				data: cookies,
			}
		} catch (error) {
			set.status = 500
			logger.error("/routes/cookies.ts", `Failed listing cookies: ${error}`)
			return {
				success: false,
				message: `Failed to list cookie files: ${error instanceof Error ? error.message : String(error)}`,
			}
		}
	})

	// GET /api/cookies/:platform - Read full content & stats for a specific <platform>-cookie.txt
	.get("/:platform", async ({ params, set }) => {
		try {
			const detail = await readCookie(decodeURIComponent(params.platform))
			return {
				success: true,
				data: detail,
			}
		} catch (error) {
			set.status = mapCookieErrorStatus(error)
			return {
				success: false,
				message: error instanceof Error ? error.message : String(error),
			}
		}
	})

	// POST /api/cookies - Create a new <platform>-cookie.txt file
	.post(
		"/",
		async ({ body, set }) => {
			try {
				const created = await createCookie(body.platform, body.content, {
					overwrite: body.overwrite,
				})
				set.status = 201
				return {
					success: true,
					data: created,
					message: `Saved ${created.fileName} (${created.cookieCount} cookie entries)`,
				}
			} catch (error) {
				set.status = mapCookieErrorStatus(error)
				return {
					success: false,
					message: error instanceof Error ? error.message : String(error),
				}
			}
		},
		{
			body: t.Object({
				platform: t.String({ minLength: 1 }),
				content: t.String({ minLength: 1 }),
				overwrite: t.Optional(t.Boolean()),
			}),
		},
	)

	// PUT /api/cookies/:platform - Update (or rename) an existing <platform>-cookie.txt file
	.put(
		"/:platform",
		async ({ params, body, set }) => {
			try {
				const updated = await updateCookie(
					decodeURIComponent(params.platform),
					body.content,
					{ newPlatform: body.newPlatform },
				)
				return {
					success: true,
					data: updated,
					message: `Updated ${updated.fileName} (${updated.cookieCount} cookie entries)`,
				}
			} catch (error) {
				set.status = mapCookieErrorStatus(error)
				return {
					success: false,
					message: error instanceof Error ? error.message : String(error),
				}
			}
		},
		{
			body: t.Object({
				content: t.String({ minLength: 1 }),
				newPlatform: t.Optional(t.String()),
			}),
		},
	)

	// DELETE /api/cookies/:platform - Remove <platform>-cookie.txt from disk
	.delete("/:platform", async ({ params, set }) => {
		try {
			const deleted = await deleteCookie(decodeURIComponent(params.platform))
			return {
				success: true,
				data: deleted,
				message: `Deleted ${deleted.fileName}`,
			}
		} catch (error) {
			set.status = mapCookieErrorStatus(error)
			return {
				success: false,
				message: error instanceof Error ? error.message : String(error),
			}
		}
	})
