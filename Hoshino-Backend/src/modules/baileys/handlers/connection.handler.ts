import type { Boom } from "@hapi/boom"
import { agentRepository } from "@repositories/agent.repository"
import { commandRepository } from "@repositories/command.repository"
import { analytics } from "@services/analytics"
import { wsManager } from "@services/wsManager"
import { logger } from "@utils/logger"
import { type ConnectionState, DisconnectReason, type WASocket } from "baileys"
import type { AgentSession } from "../types"
import type { WAVersionTuple } from "../utils/waVersion"

const MAX_CONSECUTIVE_405_ATTEMPTS = 5

export interface ConnectionHandlerContext {
	sock: WASocket
	safeAgentId: string
	agentName: string
	agentPhoneNumber?: string
	sessionInfo: AgentSession
	sessions: Map<string, WASocket>
	isStopping: Set<string>
	reconnectAttempts: Map<string, number>
	consecutive405Attempts: Map<string, number>
	waVersion: WAVersionTuple
	clearSession: () => Promise<void>
	onReconnect: () => Promise<void>
	onVersionMismatch?: () => void
	onVersionVerified?: (version: WAVersionTuple) => void
}

/**
 * Handles pairing code generation flow for unregistered credentials with a phone number.
 */
export async function requestPairingCode(
	sock: WASocket,
	safeAgentId: string,
	agentName: string,
	agentPhoneNumber: string,
	sessionInfo: AgentSession,
	isStopping: Set<string>,
): Promise<void> {
	if (isStopping.has(safeAgentId)) return

	try {
		const cleanPhone = agentPhoneNumber.replace(/[^0-9]/g, "")
		const pairingCode = await sock.requestPairingCode(cleanPhone)

		sessionInfo.pairingCode = pairingCode
		sessionInfo.status = "pairing_code"
		sessionInfo.updatedAt = new Date()

		await agentRepository.upsertAgentStatus(
			safeAgentId,
			agentName,
			"pairing_code",
			agentPhoneNumber,
		)

		wsManager.broadcast({
			type: "pairing_code",
			agentId: safeAgentId,
			payload: { pairingCode },
		})

		logger.system(
			"/modules/baileys/handlers/connection.handler.ts",
			`Pairing code generated for Agent [${agentName}]: ${pairingCode}`,
		)
		analytics.track({
			eventName: "agent_pairing_code_generated",
			category: "system",
			platform: "backend",
			agentId: safeAgentId,
			params: { agentName },
		})
	} catch (error) {
		const errMsg = error instanceof Error ? error.message : String(error)
		if (errMsg.includes("Cancelled") || errMsg.includes("Connection Closed")) {
			logger.warn(
				"/modules/baileys/handlers/connection.handler.ts",
				`Pairing code request cancelled for Agent [${agentName}]`,
			)
			return
		}

		logger.error(
			"/modules/baileys/handlers/connection.handler.ts",
			`Failed to request pairing code for Agent [${agentName}]: ${errMsg}`,
		)
		sessionInfo.pairingCode = undefined
		sessionInfo.qrCode = undefined
		sessionInfo.status = "disconnected"
		sessionInfo.updatedAt = new Date()

		await agentRepository.upsertAgentStatus(
			safeAgentId,
			agentName,
			"disconnected",
			agentPhoneNumber,
		)
		wsManager.broadcast({
			type: "status_change",
			agentId: safeAgentId,
			payload: { status: "disconnected", reason: errMsg },
		})
	}
}

/**
 * Handles QR code generation update.
 */
async function handleQrUpdate(
	qr: string,
	ctx: ConnectionHandlerContext,
): Promise<void> {
	const {
		safeAgentId,
		agentName,
		agentPhoneNumber,
		sessionInfo,
		consecutive405Attempts,
		waVersion,
		onVersionVerified,
	} = ctx

	consecutive405Attempts.delete(safeAgentId)
	onVersionVerified?.(waVersion)

	sessionInfo.qrCode = qr
	sessionInfo.status = "qr_code"
	sessionInfo.updatedAt = new Date()

	await agentRepository.upsertAgentStatus(
		safeAgentId,
		agentName,
		"qr_code",
		agentPhoneNumber,
	)

	wsManager.broadcast({
		type: "qr_code",
		agentId: safeAgentId,
		payload: { qrCode: qr },
	})

	logger.system(
		"/modules/baileys/handlers/connection.handler.ts",
		`QR code generated for Agent [${agentName}]`,
	)
	analytics.track({
		eventName: "agent_qr_generated",
		category: "system",
		platform: "backend",
		agentId: safeAgentId,
		params: { agentName },
	})
}

/**
 * Handles closed connection, evaluating reconnect backoff vs logged out session cleanup.
 */
export async function handleConnectionClose(
	lastDisconnect: ConnectionState["lastDisconnect"],
	ctx: ConnectionHandlerContext,
): Promise<void> {
	const {
		safeAgentId,
		agentName,
		agentPhoneNumber,
		sessionInfo,
		sessions,
		isStopping,
		reconnectAttempts,
		consecutive405Attempts,
		clearSession,
		onReconnect,
		onVersionMismatch,
	} = ctx

	const activeSock = sessions.get(safeAgentId)
	if (activeSock && activeSock !== ctx.sock) {
		logger.warn(
			"/modules/baileys/handlers/connection.handler.ts",
			`Agent [${agentName}] ignoring close event from superseded socket instance`,
		)
		return
	}
	if (activeSock === ctx.sock) {
		sessions.delete(safeAgentId)
	}

	if (isStopping.has(safeAgentId)) {
		isStopping.delete(safeAgentId)
		reconnectAttempts.delete(safeAgentId)
		consecutive405Attempts.delete(safeAgentId)
		logger.system(
			"/modules/baileys/handlers/connection.handler.ts",
			`Agent [${agentName}] connection closed manually. Reconnect skipped.`,
		)
		return
	}

	const boomErr = lastDisconnect?.error as Boom | undefined
	const statusCode = boomErr?.output?.statusCode
	const errorReason = boomErr?.message || "unknown"
	const isConnectionReplaced =
		statusCode === DisconnectReason.connectionReplaced
	const shouldReconnect =
		statusCode !== DisconnectReason.loggedOut && !isConnectionReplaced

	if (isConnectionReplaced) {
		reconnectAttempts.delete(safeAgentId)
		consecutive405Attempts.delete(safeAgentId)
		sessionInfo.status = "disconnected"
		sessionInfo.socket = undefined
		sessionInfo.qrCode = undefined
		sessionInfo.pairingCode = undefined
		sessionInfo.updatedAt = new Date()

		await agentRepository.upsertAgentStatus(
			safeAgentId,
			agentName,
			"disconnected",
			agentPhoneNumber,
		)

		wsManager.broadcast({
			type: "status_change",
			agentId: safeAgentId,
			payload: { status: "disconnected", reason: "connection_replaced" },
		})

		logger.error(
			"/modules/baileys/handlers/connection.handler.ts",
			`Agent [${agentName}] stopped after 440 connectionReplaced (reason: ${errorReason}). Another WhatsApp Web client opened a session with these credentials; keeping DB auth state without reconnecting.`,
		)
		analytics.track({
			eventName: "agent_disconnected",
			category: "system",
			platform: "backend",
			agentId: safeAgentId,
			params: { agentName, reason: "connection_replaced" },
		})
		return
	}

	if (statusCode === 405) {
		onVersionMismatch?.()
		const count405 = (consecutive405Attempts.get(safeAgentId) ?? 0) + 1
		consecutive405Attempts.set(safeAgentId, count405)

		if (count405 >= MAX_CONSECUTIVE_405_ATTEMPTS) {
			reconnectAttempts.delete(safeAgentId)
			consecutive405Attempts.delete(safeAgentId)
			sessionInfo.status = "disconnected"
			sessionInfo.socket = undefined
			sessionInfo.qrCode = undefined
			sessionInfo.pairingCode = undefined
			sessionInfo.updatedAt = new Date()

			await agentRepository.upsertAgentStatus(
				safeAgentId,
				agentName,
				"disconnected",
				agentPhoneNumber,
			)

			wsManager.broadcast({
				type: "status_change",
				agentId: safeAgentId,
				payload: { status: "disconnected" },
			})

			logger.error(
				"/modules/baileys/handlers/connection.handler.ts",
				`Agent [${agentName}] stopped after ${count405} consecutive HTTP 405 rejections (reason: ${errorReason}). WhatsApp protocol likely changed — try updating Baileys (bun update baileys) and reconnect manually.`,
			)
			return
		}
	} else {
		consecutive405Attempts.delete(safeAgentId)
	}

	if (shouldReconnect) {
		const attempts = (reconnectAttempts.get(safeAgentId) ?? 0) + 1
		reconnectAttempts.set(safeAgentId, attempts)
		const delay = Math.min(1000 * 2 ** (attempts - 1), 30000)

		sessionInfo.status = "connecting"
		sessionInfo.updatedAt = new Date()

		await agentRepository.upsertAgentStatus(
			safeAgentId,
			agentName,
			"connecting",
			agentPhoneNumber,
		)

		wsManager.broadcast({
			type: "status_change",
			agentId: safeAgentId,
			payload: { status: "connecting" },
		})

		logger.warn(
			"/modules/baileys/handlers/connection.handler.ts",
			`Agent [${agentName}] connection closed (status: ${statusCode ?? "unknown"}, reason: ${errorReason}). Reconnecting in ${delay / 1000}s (attempt ${attempts})...`,
		)

		setTimeout(async () => {
			if (!isStopping.has(safeAgentId)) {
				await onReconnect()
			}
		}, delay)
		return
	}

	// Logged out: wipe session
	reconnectAttempts.delete(safeAgentId)
	sessionInfo.status = "disconnected"
	sessionInfo.socket = undefined
	sessionInfo.qrCode = undefined
	sessionInfo.pairingCode = undefined
	sessionInfo.updatedAt = new Date()

	await agentRepository.upsertAgentStatus(
		safeAgentId,
		agentName,
		"disconnected",
		agentPhoneNumber,
	)

	wsManager.broadcast({
		type: "status_change",
		agentId: safeAgentId,
		payload: { status: "disconnected" },
	})

	await clearSession()
	logger.system(
		"/modules/baileys/handlers/connection.handler.ts",
		`Agent [${agentName}] logged out. Cleared DB session.`,
	)
	analytics.track({
		eventName: "agent_disconnected",
		category: "system",
		platform: "backend",
		agentId: safeAgentId,
		params: { agentName, reason: "logged_out" },
	})
}

/**
 * Handles successful connection opening.
 */
async function handleConnectionOpen(
	ctx: ConnectionHandlerContext,
): Promise<void> {
	const {
		sock,
		safeAgentId,
		agentName,
		agentPhoneNumber,
		sessionInfo,
		reconnectAttempts,
		consecutive405Attempts,
		waVersion,
		onVersionVerified,
	} = ctx

	reconnectAttempts.delete(safeAgentId)
	consecutive405Attempts.delete(safeAgentId)
	onVersionVerified?.(waVersion)
	sessionInfo.status = "connected"
	sessionInfo.qrCode = undefined
	sessionInfo.pairingCode = undefined
	sessionInfo.updatedAt = new Date()

	await agentRepository.upsertAgentStatus(
		safeAgentId,
		agentName,
		"connected",
		agentPhoneNumber,
	)

	wsManager.broadcast({
		type: "status_change",
		agentId: safeAgentId,
		payload: { status: "connected" },
	})

	logger.system(
		"/modules/baileys/handlers/connection.handler.ts",
		`Agent [${agentName}] connection opened successfully`,
	)
	analytics.track({
		eventName: "agent_connected",
		category: "system",
		platform: "backend",
		agentId: safeAgentId,
		params: { agentName, waVersion: waVersion.join(".") },
	})

	for (const rawOwnerJid of [sock.user?.id, sock.user?.lid]) {
		if (!rawOwnerJid) continue
		const ownerJid = commandRepository.normalizeJid(rawOwnerJid)
		await commandRepository.addOwner(safeAgentId, ownerJid, "master")
	}

	// Proactively synchronize and auto-map LIDs and Phone Numbers for all registered owners
	syncAgentOwnerLids(safeAgentId, sock).catch((err) => {
		logger.warn(
			"/modules/baileys/handlers/connection.handler.ts",
			`[${safeAgentId}] Error during initial owner LID sync: ${err}`,
		)
	})
}

/**
 * Automatically maps and synchronizes owner phone numbers to LIDs (and vice versa)
 * using Baileys Signal Store & USync.
 */
export async function syncAgentOwnerLids(
	agentId: string,
	sock: WASocket,
): Promise<void> {
	const lidMapping = sock.signalRepository?.lidMapping
	if (!lidMapping) return

	try {
		const isConsistentPair = async (
			pnJid: string,
			lidJid: string,
		): Promise<boolean> => {
			const reversePn = await lidMapping.getPNForLID(lidJid).catch(() => null)
			if (reversePn && commandRepository.normalizeJid(reversePn) !== pnJid) {
				return false
			}
			const forwardLid = await lidMapping.getLIDForPN(pnJid).catch(() => null)
			if (forwardLid && commandRepository.normalizeJid(forwardLid) !== lidJid) {
				return false
			}
			return true
		}

		const existingOwners = await commandRepository.getOwners(agentId)
		for (const owner of existingOwners) {
			const cleanOwnerJid = commandRepository.normalizeJid(owner.userJid)
			if (cleanOwnerJid.endsWith("@s.whatsapp.net")) {
				try {
					const lid = await lidMapping.getLIDForPN(cleanOwnerJid)
					if (lid) {
						const cleanLid = commandRepository.normalizeJid(lid)
						if (!(await isConsistentPair(cleanOwnerJid, cleanLid))) {
							logger.warn(
								"/modules/baileys/handlers/connection.handler.ts",
								`[${agentId}] Skipped inconsistent owner mapping PN ${cleanOwnerJid} -> LID ${cleanLid}`,
							)
							continue
						}
						await commandRepository.addOwner(
							agentId,
							cleanLid,
							(owner.role as "master" | "owner") || "owner",
						)
						logger.info(
							"/modules/baileys/handlers/connection.handler.ts",
							`[${agentId}] Auto-mapped owner PN ${cleanOwnerJid} to LID ${cleanLid}`,
						)
					}
				} catch {}
			} else if (cleanOwnerJid.endsWith("@lid")) {
				try {
					const pn = await lidMapping.getPNForLID(cleanOwnerJid)
					if (pn) {
						const cleanPn = commandRepository.normalizeJid(pn)
						if (!(await isConsistentPair(cleanPn, cleanOwnerJid))) {
							logger.warn(
								"/modules/baileys/handlers/connection.handler.ts",
								`[${agentId}] Skipped inconsistent owner mapping LID ${cleanOwnerJid} -> PN ${cleanPn}`,
							)
							continue
						}
						await commandRepository.addOwner(
							agentId,
							cleanPn,
							(owner.role as "master" | "owner") || "owner",
						)
						logger.info(
							"/modules/baileys/handlers/connection.handler.ts",
							`[${agentId}] Auto-mapped owner LID ${cleanOwnerJid} to PN ${cleanPn}`,
						)
					}
				} catch {}
			}
		}
		const existingBlacklist = await commandRepository.getBlacklist(agentId)
		for (const item of existingBlacklist) {
			const cleanJid = commandRepository.normalizeJid(item.userJid)
			if (cleanJid.endsWith("@s.whatsapp.net")) {
				try {
					const lid = await lidMapping.getLIDForPN(cleanJid)
					if (lid) {
						const cleanLid = commandRepository.normalizeJid(lid)
						if (!(await isConsistentPair(cleanJid, cleanLid))) continue
						await commandRepository.addBlacklist(
							agentId,
							cleanLid,
							item.reason || undefined,
						)
					}
				} catch {}
			} else if (cleanJid.endsWith("@lid")) {
				try {
					const pn = await lidMapping.getPNForLID(cleanJid)
					if (pn) {
						const cleanPn = commandRepository.normalizeJid(pn)
						if (!(await isConsistentPair(cleanPn, cleanJid))) continue
						await commandRepository.addBlacklist(
							agentId,
							cleanPn,
							item.reason || undefined,
						)
					}
				} catch {}
			}
		}
	} catch (err) {
		logger.warn(
			"/modules/baileys/handlers/connection.handler.ts",
			`[${agentId}] Failed to sync owner LIDs: ${err}`,
		)
	}
}

/**
 * Main dispatcher for 'connection.update' events using clean guard clauses.
 */
export async function handleConnectionUpdate(
	update: Partial<ConnectionState>,
	ctx: ConnectionHandlerContext,
): Promise<void> {
	const { connection, lastDisconnect, qr } = update
	const { sock, agentPhoneNumber } = ctx

	if (qr && !agentPhoneNumber && !sock.authState.creds.registered) {
		await handleQrUpdate(qr, ctx)
	}

	if (connection === "close") {
		await handleConnectionClose(lastDisconnect, ctx)
		return
	}

	if (connection === "open") {
		await handleConnectionOpen(ctx)
	}
}
