import { logger } from "@utils/logger"
import { type BinaryNode, getBinaryNodeChild } from "baileys"

const DEFAULT_OFFLINE_BATCH_SIZE = 100
const DEFAULT_MAX_EXTRA_BATCHES = 100
const DEFAULT_BATCH_PACING_MS = 200
const DEFAULT_IDLE_PROBE_MS = 3_500
const DEFAULT_MAX_IDLE_PROBES = 2

export interface OfflineBatchDrainOptions {
	batchSize?: number
	maxExtraBatches?: number
	pacingMs?: number
	idleProbeMs?: number
	maxIdleProbes?: number
}

export interface OfflineBatchWs {
	readonly isOpen: boolean
	on(
		event: "CB:ib,,offline_preview",
		listener: (node: BinaryNode) => void,
	): unknown
	on(event: "CB:ib,,offline", listener: () => void): unknown
	on(
		event: "frame",
		listener: (frame: BinaryNode | Uint8Array) => void,
	): unknown
	on(event: "close", listener: () => void): unknown
	off(
		event: "CB:ib,,offline_preview",
		listener: (node: BinaryNode) => void,
	): unknown
	off(event: "CB:ib,,offline", listener: () => void): unknown
	off(
		event: "frame",
		listener: (frame: BinaryNode | Uint8Array) => void,
	): unknown
	off(event: "close", listener: () => void): unknown
}

export interface OfflineBatchWs {
	readonly isOpen: boolean
	on(
		event: "CB:ib,,offline_preview",
		listener: (node: BinaryNode) => void,
	): unknown
	on(event: "CB:ib,,offline", listener: () => void): unknown
	on(event: "frame", listener: (frame: BinaryNode | Uint8Array) => void): unknown
	on(event: "close", listener: () => void): unknown
	off(
		event: "CB:ib,,offline_preview",
		listener: (node: BinaryNode) => void,
	): unknown
	off(event: "CB:ib,,offline", listener: () => void): unknown
	off(
		event: "frame",
		listener: (frame: BinaryNode | Uint8Array) => void,
	): unknown
	off(event: "close", listener: () => void): unknown
}

export interface OfflineBatchSocket {
	ws: OfflineBatchWs
	sendNode(frame: BinaryNode): Promise<void>
	registerSocketEndHandler?: (
		handler: (error: Error | undefined) => void | Promise<void>,
	) => void
}

/**
 * Attaches an offline_batch continuation drainer to a Baileys socket.
 *
 * Baileys v7.0.x only sends a single `<ib><offline_batch count="100"/></ib>` on
 * `CB:ib,,offline_preview`, which stalls WhatsApp catch-up delivery and triggers the
 * 30s `Buffer timeout reached, auto-flushing` fallback whenever >100 offline stanzas
 * wait on the server. This drainer requests subsequent batches (paced by incoming
 * `offline` frames with an idle fallback timer) until `CB:ib,,offline` or close fires.
 */
export function attachOfflineBatchDrainer(
	sock: OfflineBatchSocket,
	safeAgentId: string,
	options: OfflineBatchDrainOptions = {},
): () => void {
	const batchSize = Math.max(1, options.batchSize ?? DEFAULT_OFFLINE_BATCH_SIZE)
	const maxExtraBatches = Math.max(
		1,
		options.maxExtraBatches ?? DEFAULT_MAX_EXTRA_BATCHES,
	)
	const pacingMs = Math.max(0, options.pacingMs ?? DEFAULT_BATCH_PACING_MS)
	const idleProbeMs = Math.max(50, options.idleProbeMs ?? DEFAULT_IDLE_PROBE_MS)
	const maxIdleProbes = Math.max(
		0,
		options.maxIdleProbes ?? DEFAULT_MAX_IDLE_PROBES,
	)

	let active = false
	let completed = false
	let framesInCurrentBatch = 0
	let extraBatchesSent = 0
	let idleProbes = 0
	let batchSendInFlight = false
	let pacingTimer: ReturnType<typeof setTimeout> | undefined
	let idleTimer: ReturnType<typeof setTimeout> | undefined

	const clearTimers = () => {
		if (pacingTimer) {
			clearTimeout(pacingTimer)
			pacingTimer = undefined
		}
		if (idleTimer) {
			clearTimeout(idleTimer)
			idleTimer = undefined
		}
	}

	const cleanup = () => {
		if (completed) return
		completed = true
		active = false
		clearTimers()
		sock.ws.off("CB:ib,,offline_preview", onOfflinePreview)
		sock.ws.off("CB:ib,,offline", onOfflineComplete)
		sock.ws.off("frame", onFrame)
		sock.ws.off("close", cleanup)
	}

	const armIdleTimer = () => {
		if (idleTimer) {
			clearTimeout(idleTimer)
			idleTimer = undefined
		}
		if (completed || !active || idleProbes >= maxIdleProbes) {
			return
		}
		idleTimer = setTimeout(() => {
			idleTimer = undefined
			void requestNextBatch("idle_probe")
		}, idleProbeMs)
		if (typeof idleTimer.unref === "function") {
			idleTimer.unref()
		}
	}

	const requestNextBatch = async (reason: "batch_full" | "idle_probe") => {
		if (completed || !active || batchSendInFlight || !sock.ws.isOpen) {
			return
		}
		if (extraBatchesSent >= maxExtraBatches) {
			logger.warn(
				"/modules/baileys/utils/offlineBatchDrain.ts",
				`[${safeAgentId}] Reached MAX_EXTRA_BATCHES (${maxExtraBatches}); stopping offline batch drain`,
			)
			cleanup()
			return
		}

		if (idleTimer) {
			clearTimeout(idleTimer)
			idleTimer = undefined
		}

		batchSendInFlight = true
		framesInCurrentBatch = 0
		extraBatchesSent += 1
		if (reason === "idle_probe") {
			idleProbes += 1
		} else {
			idleProbes = 0
		}

		try {
			await sock.sendNode({
				tag: "ib",
				attrs: {},
				content: [
					{
						tag: "offline_batch",
						attrs: { count: String(batchSize) },
					},
				],
			})
			if (!completed && active) {
				armIdleTimer()
			}
		} catch (error) {
			logger.warn(
				"/modules/baileys/utils/offlineBatchDrain.ts",
				`[${safeAgentId}] Failed requesting offline_batch #${extraBatchesSent + 1}: ${error}`,
			)
			cleanup()
		} finally {
			batchSendInFlight = false
		}
	}

	const onOfflinePreview = (node: BinaryNode) => {
		if (completed) return
		const previewChild = getBinaryNodeChild(node, "offline_preview")
		const total = Number.parseInt(previewChild?.attrs.count ?? "0", 10)
		if (!Number.isFinite(total) || total <= batchSize) {
			return
		}

		// Baileys sends the 1st offline_batch(100) internally; drain batches 2..N here.
		active = true
		framesInCurrentBatch = 0
		idleProbes = 0
		logger.info(
			"/modules/baileys/utils/offlineBatchDrain.ts",
			`[${safeAgentId}] Offline preview reported ${total} pending stanzas; enabling multi-batch drain`,
		)
		armIdleTimer()
	}

	const onFrame = (frame: BinaryNode | Uint8Array) => {
		if (!active || completed || frame instanceof Uint8Array) return
		if (!frame.attrs?.offline) return

		idleProbes = 0
		framesInCurrentBatch += 1
		armIdleTimer()

		if (
			framesInCurrentBatch >= batchSize &&
			!pacingTimer &&
			!batchSendInFlight
		) {
			if (idleTimer) {
				clearTimeout(idleTimer)
				idleTimer = undefined
			}
			pacingTimer = setTimeout(() => {
				pacingTimer = undefined
				void requestNextBatch("batch_full")
			}, pacingMs)
			if (typeof pacingTimer.unref === "function") {
				pacingTimer.unref()
			}
		}
	}

	const onOfflineComplete = () => {
		if (active && !completed) {
			logger.info(
				"/modules/baileys/utils/offlineBatchDrain.ts",
				`[${safeAgentId}] Offline queue drained cleanly (+${extraBatchesSent} extra batch(es))`,
			)
		}
		cleanup()
	}

	sock.ws.on("CB:ib,,offline_preview", onOfflinePreview)
	sock.ws.on("CB:ib,,offline", onOfflineComplete)
	sock.ws.on("frame", onFrame)
	sock.ws.on("close", cleanup)
	sock.registerSocketEndHandler?.(() => {
		cleanup()
	})

	return cleanup
}
