import { sql } from "@utils/db"
import { logger } from "@utils/logger"
import {
	BufferJSON,
	type proto,
	updateMessageWithEventResponse,
	updateMessageWithPollUpdate,
} from "baileys"

export type InteractiveKind = "poll" | "event"

export interface InteractiveRecord {
	agentId: string
	jid: string
	messageId: string
	kind: InteractiveKind
	creatorJid: string
	title: string | null
	messageJson: proto.IMessage
	updatesJson: (proto.IPollUpdate | proto.IEventResponse)[]
	createdAt: Date
	updatedAt: Date
}

function reviveWithBufferJson<T>(raw: unknown, fallback: T): T {
	if (raw === null || raw === undefined) return fallback
	try {
		const jsonString = typeof raw === "string" ? raw : JSON.stringify(raw)
		return JSON.parse(jsonString, BufferJSON.reviver) as T
	} catch {
		return fallback
	}
}

export class InteractiveRepository {
	private static instance: InteractiveRepository

	private constructor() {}

	public static getInstance(): InteractiveRepository {
		if (!InteractiveRepository.instance) {
			InteractiveRepository.instance = new InteractiveRepository()
		}
		return InteractiveRepository.instance
	}

	/**
	 * Persists a sent or incoming Poll / Event creation payload including its BufferJSON messageSecret.
	 */
	public async saveInteractiveMessage(input: {
		agentId: string
		jid: string
		messageId: string
		kind: InteractiveKind
		creatorJid: string
		title?: string | null
		message: proto.IMessage
	}): Promise<void> {
		try {
			const serializedMsg = JSON.stringify(input.message, BufferJSON.replacer)
			await sql`
				INSERT INTO public.interactive_messages (
					agent_id, jid, message_id, kind, creator_jid, title, message_json
				)
				VALUES (
					${input.agentId}, ${input.jid}, ${input.messageId}, ${input.kind},
					${input.creatorJid}, ${input.title ?? null}, ${serializedMsg}
				)
				ON CONFLICT (agent_id, jid, message_id)
				DO UPDATE SET
					title = COALESCE(EXCLUDED.title, public.interactive_messages.title),
					creator_jid = CASE
						WHEN EXCLUDED.creator_jid != '' THEN EXCLUDED.creator_jid
						ELSE public.interactive_messages.creator_jid
					END,
					message_json = EXCLUDED.message_json,
					updated_at = CURRENT_TIMESTAMP;
			`
		} catch (error) {
			logger.error(
				"/repositories/interactive.repository.ts",
				`Failed saving interactive ${input.kind} ${input.messageId}: ${error}`,
			)
		}
	}

	/**
	 * Fetches a specific Poll or Event record by agent, chat JID, and message ID.
	 */
	public async getInteractiveMessage(
		agentId: string,
		jid: string,
		messageId: string,
	): Promise<InteractiveRecord | null> {
		try {
			const rows = await sql`
				SELECT
					agent_id as "agentId",
					jid,
					message_id as "messageId",
					kind,
					creator_jid as "creatorJid",
					title,
					message_json as "messageJson",
					updates_json as "updatesJson",
					created_at as "createdAt",
					updated_at as "updatedAt"
				FROM public.interactive_messages
				WHERE agent_id = ${agentId} AND jid = ${jid} AND message_id = ${messageId}
				LIMIT 1
			`
			const row = rows[0] as Record<string, unknown> | undefined
			if (!row) return null
			return this.mapRow(row)
		} catch (error) {
			logger.warn(
				"/repositories/interactive.repository.ts",
				`Failed fetching interactive message ${messageId}: ${error}`,
			)
			return null
		}
	}

	/**
	 * Fetches the most recent Poll or Event record created in a chat.
	 */
	public async getLatestInteractiveMessage(
		agentId: string,
		jid: string,
		kind: InteractiveKind,
	): Promise<InteractiveRecord | null> {
		try {
			const rows = await sql`
				SELECT
					agent_id as "agentId",
					jid,
					message_id as "messageId",
					kind,
					creator_jid as "creatorJid",
					title,
					message_json as "messageJson",
					updates_json as "updatesJson",
					created_at as "createdAt",
					updated_at as "updatedAt"
				FROM public.interactive_messages
				WHERE agent_id = ${agentId} AND jid = ${jid} AND kind = ${kind}
				ORDER BY created_at DESC
				LIMIT 1
			`
			const row = rows[0] as Record<string, unknown> | undefined
			if (!row) return null
			return this.mapRow(row)
		} catch (error) {
			logger.warn(
				"/repositories/interactive.repository.ts",
				`Failed fetching latest ${kind} for ${jid}: ${error}`,
			)
			return null
		}
	}

	/**
	 * Merges an incoming decrypted poll vote into the stored poll record.
	 */
	public async upsertPollVote(
		agentId: string,
		jid: string,
		messageId: string,
		pollUpdate: proto.IPollUpdate,
	): Promise<InteractiveRecord | null> {
		const record = await this.getInteractiveMessage(agentId, jid, messageId)
		if (!record) return null

		const state: { pollUpdates: proto.IPollUpdate[] } = {
			pollUpdates: [...(record.updatesJson as proto.IPollUpdate[])],
		}
		updateMessageWithPollUpdate(state, pollUpdate)

		await this.saveUpdates(agentId, jid, messageId, state.pollUpdates)
		return {
			...record,
			updatesJson: state.pollUpdates,
			updatedAt: new Date(),
		}
	}

	/**
	 * Merges an incoming event RSVP response into the stored event record.
	 */
	public async upsertEventResponse(
		agentId: string,
		jid: string,
		messageId: string,
		eventResponse: proto.IEventResponse,
	): Promise<InteractiveRecord | null> {
		const record = await this.getInteractiveMessage(agentId, jid, messageId)
		if (!record) return null

		const state: { eventResponses: proto.IEventResponse[] } = {
			eventResponses: [...(record.updatesJson as proto.IEventResponse[])],
		}
		updateMessageWithEventResponse(state, eventResponse)

		await this.saveUpdates(agentId, jid, messageId, state.eventResponses)
		return {
			...record,
			updatesJson: state.eventResponses,
			updatedAt: new Date(),
		}
	}

	private async saveUpdates(
		agentId: string,
		jid: string,
		messageId: string,
		updates: (proto.IPollUpdate | proto.IEventResponse)[],
	): Promise<void> {
		try {
			const serializedUpdates = JSON.stringify(updates, BufferJSON.replacer)
			await sql`
				UPDATE public.interactive_messages
				SET updates_json = ${serializedUpdates}, updated_at = CURRENT_TIMESTAMP
				WHERE agent_id = ${agentId} AND jid = ${jid} AND message_id = ${messageId}
			`
		} catch (error) {
			logger.error(
				"/repositories/interactive.repository.ts",
				`Failed updating responses for ${messageId}: ${error}`,
			)
		}
	}

	private mapRow(row: Record<string, unknown>): InteractiveRecord {
		return {
			agentId: String(row.agentId),
			jid: String(row.jid),
			messageId: String(row.messageId),
			kind: row.kind === "event" ? "event" : "poll",
			creatorJid: String(row.creatorJid || ""),
			title: row.title ? String(row.title) : null,
			messageJson: reviveWithBufferJson<proto.IMessage>(row.messageJson, {}),
			updatesJson: reviveWithBufferJson<
				(proto.IPollUpdate | proto.IEventResponse)[]
			>(row.updatesJson, []),
			createdAt: new Date(row.createdAt as string | Date),
			updatedAt: new Date(row.updatedAt as string | Date),
		}
	}
}

export const interactiveRepository = InteractiveRepository.getInstance()
