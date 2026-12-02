import type NodeCache from "@cacheable/node-cache"
import { commandRepository } from "@repositories/command.repository"
import { analytics } from "@services/analytics"
import { logger } from "@utils/logger"
import type { GroupMetadata, WASocket } from "baileys"
import { refreshGroupCache } from "../utils/groupHelper"

export interface GroupHandlerContext {
	sock: WASocket
	safeAgentId: string
	groupCache: NodeCache<unknown>
}

/**
 * Handles 'groups.update' event to refresh group metadata cache.
 */
export async function handleGroupsUpdate(
	groups: Partial<GroupMetadata>[],
	sock: WASocket,
	groupCache: NodeCache<unknown>,
): Promise<void> {
	if (!groups?.length) return

	for (const group of groups) {
		if (!group.id) continue
		await refreshGroupCache(sock, group.id, groupCache)
	}
}

/**
 * Renders a group welcome/goodbye announcement template replacing `{user}`, `{group}`, and `{count}` variables cleanly.
 */
export function renderGroupAnnouncementTemplate(
	template: string | null | undefined,
	params: {
		mentionTags: string
		groupName: string
		memberCount: number
		defaultText: string
	},
): string {
	const raw = template?.trim()
	if (!raw) return params.defaultText

	return raw
		.replace(/\{user\}/gi, params.mentionTags)
		.replace(/\{group\}/gi, params.groupName)
		.replace(/\{count\}/gi, String(params.memberCount))
}

/**
 * Sends welcome message to newly joined participants.
 */
async function sendWelcomeMessage(
	sock: WASocket,
	groupId: string,
	participants: (string | { id: string })[],
	groupCache: NodeCache<unknown>,
	customTemplate?: string | null,
): Promise<void> {
	const mentions = participants.map((p) => {
		const pJid = typeof p === "string" ? p : p.id
		return commandRepository.normalizeJid(pJid)
	})

	const groupMeta = groupCache.get(groupId) as GroupMetadata | undefined
	const groupName = groupMeta?.subject || "kami"
	const mentionTags = `@${mentions.map((m) => m.split("@")[0]).join(", @")}`
	const defaultText = `👋 Selamat datang ${mentionTags} di grup *${groupName}*!`
	const welcomeText = renderGroupAnnouncementTemplate(customTemplate, {
		mentionTags,
		groupName,
		memberCount: groupMeta?.participants?.length ?? mentions.length,
		defaultText,
	})

	await sock.sendMessage(groupId, {
		text: welcomeText,
		mentions,
	})
}

/**
 * Sends goodbye message when participants leave or get removed.
 */
async function sendGoodbyeMessage(
	sock: WASocket,
	groupId: string,
	participants: (string | { id: string })[],
	groupCache: NodeCache<unknown>,
	customTemplate?: string | null,
): Promise<void> {
	const mentions = participants.map((p) => {
		const pJid = typeof p === "string" ? p : p.id
		return commandRepository.normalizeJid(pJid)
	})

	const groupMeta = groupCache.get(groupId) as GroupMetadata | undefined
	const groupName = groupMeta?.subject || "grup"
	const mentionTags = `@${mentions.map((m) => m.split("@")[0]).join(", @")}`
	const defaultText = `👋 Selamat tinggal ${mentionTags}!`
	const goodbyeText = renderGroupAnnouncementTemplate(customTemplate, {
		mentionTags,
		groupName,
		memberCount: groupMeta?.participants?.length ?? 0,
		defaultText,
	})

	await sock.sendMessage(groupId, {
		text: goodbyeText,
		mentions,
	})
}

/**
 * Handles 'group-participants.update' event for welcome & goodbye announcements using clean guard clauses.
 */
export async function handleGroupParticipantsUpdate(
	update: {
		id: string
		author?: string
		participants: (string | { id: string })[]
		action: string
	},
	ctx: GroupHandlerContext,
): Promise<void> {
	const { id, participants, action } = update
	if (!id || !participants?.length) return

	const { sock, safeAgentId, groupCache } = ctx

	// Refresh cached group metadata on all participant lifecycle changes
	await refreshGroupCache(sock, id, groupCache)

	const groupMeta = groupCache.get(id) as GroupMetadata | undefined
	const eventNameMap: Record<string, string> = {
		add: "group_member_join",
		remove: "group_member_leave",
		promote: "group_member_promote",
		demote: "group_member_demote",
	}
	const analyticsEvent = eventNameMap[action]
	if (analyticsEvent) {
		analytics.track({
			eventName: analyticsEvent,
			category: "whatsapp",
			platform: "whatsapp",
			agentId: safeAgentId,
			chatJid: id,
			value: participants.length,
			params: {
				action,
				participantCount: participants.length,
				groupName: groupMeta?.subject || undefined,
			},
		})
	}

	// Only send automatic announcements for join/leave events
	if (action !== "add" && action !== "remove") return

	try {
		const groupSettings = await commandRepository.getGroupSettings(
			safeAgentId,
			id,
		)

		// Guard: bot must be enabled in group
		if (!groupSettings.botEnabled) return

		if (action === "add" && groupSettings.welcomeEnabled) {
			await sendWelcomeMessage(
				sock,
				id,
				participants,
				groupCache,
				groupSettings.welcomeTemplate,
			)
			return
		}

		if (action === "remove" && groupSettings.goodbyeEnabled) {
			await sendGoodbyeMessage(
				sock,
				id,
				participants,
				groupCache,
				groupSettings.goodbyeTemplate,
			)
		}
	} catch (err) {
		logger.error(
			"/modules/baileys/handlers/group.handler.ts",
			`Welcome/Goodbye event processing error: ${err}`,
		)
	}
}
