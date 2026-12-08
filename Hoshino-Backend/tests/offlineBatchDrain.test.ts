import { describe, expect, test } from "bun:test"
import { EventEmitter } from "node:events"
import type { BinaryNode, WAMessage } from "baileys"
import { resolveStoredProtoMessage } from "../src/modules/baileys/utils/interactiveMessages"
import {
	attachOfflineBatchDrainer,
	type OfflineBatchSocket,
} from "../src/modules/baileys/utils/offlineBatchDrain"

class MockWs extends EventEmitter {
	isOpen = true
}

function createMockSocket() {
	const ws = new MockWs()
	const sentNodes: BinaryNode[] = []
	const endHandlers: Array<(error: Error | undefined) => void | Promise<void>> =
		[]

	const sock: OfflineBatchSocket = {
		ws,
		sendNode: async (frame: BinaryNode) => {
			sentNodes.push(frame)
		},
		registerSocketEndHandler: (handler) => {
			endHandlers.push(handler)
		},
	}

	const emitPreview = (count: number) => {
		ws.emit("CB:ib,,offline_preview", {
			tag: "ib",
			attrs: {},
			content: [
				{
					tag: "offline_preview",
					attrs: { count: String(count) },
				},
			],
		} satisfies BinaryNode)
	}

	const emitOfflineFrame = (index: number) => {
		ws.emit("frame", {
			tag: index % 2 === 0 ? "message" : "receipt",
			attrs: { offline: String(index), id: `stanza-${index}` },
		} satisfies BinaryNode)
	}

	const emitOfflineComplete = (count = 0) => {
		ws.emit("CB:ib,,offline", {
			tag: "ib",
			attrs: {},
			content: [{ tag: "offline", attrs: { count: String(count) } }],
		} satisfies BinaryNode)
	}

	return {
		ws,
		sock,
		sentNodes,
		endHandlers,
		emitPreview,
		emitOfflineFrame,
		emitOfflineComplete,
	}
}

describe("Baileys offline_batch drainer & v7.0.2 getMessage guard", () => {
	test("does not request extra batches when offline_preview count <= batchSize", async () => {
		const mock = createMockSocket()
		attachOfflineBatchDrainer(mock.sock, "agent_test", {
			batchSize: 5,
			pacingMs: 5,
			idleProbeMs: 25,
		})

		mock.emitPreview(4)
		for (let i = 0; i < 4; i++) {
			mock.emitOfflineFrame(i)
		}
		await Bun.sleep(40)
		mock.emitOfflineComplete(4)

		expect(mock.sentNodes).toHaveLength(0)
	})

	test("drains multi-batch queues on incoming offline frames until CB:ib,,offline fires", async () => {
		const mock = createMockSocket()
		attachOfflineBatchDrainer(mock.sock, "agent_test", {
			batchSize: 5,
			pacingMs: 5,
			idleProbeMs: 80,
		})

		mock.emitPreview(12)

		// Batch 1 (handled initially by Baileys): 5 frames trigger extra batch #1
		for (let i = 0; i < 5; i++) {
			mock.emitOfflineFrame(i)
		}
		await Bun.sleep(20)
		expect(mock.sentNodes).toHaveLength(1)
		expect(mock.sentNodes[0]?.content).toEqual([
			{ tag: "offline_batch", attrs: { count: "5" } },
		])

		// Live frames without attrs.offline must be ignored
		mock.ws.emit("frame", {
			tag: "message",
			attrs: { id: "live-msg" },
		} satisfies BinaryNode)
		mock.ws.emit("frame", new Uint8Array([1, 2, 3]))

		// Batch 2: 5 more offline frames trigger extra batch #2
		for (let i = 5; i < 10; i++) {
			mock.emitOfflineFrame(i)
		}
		await Bun.sleep(20)
		expect(mock.sentNodes).toHaveLength(2)

		// Tail arrives followed by CB:ib,,offline completion marker
		mock.emitOfflineFrame(10)
		mock.emitOfflineFrame(11)
		mock.emitOfflineComplete(12)

		await Bun.sleep(100)
		expect(mock.sentNodes).toHaveLength(2)
	})

	test("uses bounded idle probes when server stalls mid-batch, then stops at maxIdleProbes", async () => {
		const mock = createMockSocket()
		attachOfflineBatchDrainer(mock.sock, "agent_test", {
			batchSize: 10,
			pacingMs: 5,
			idleProbeMs: 55,
			maxIdleProbes: 2,
		})

		mock.emitPreview(35)
		mock.emitOfflineFrame(0)
		mock.emitOfflineFrame(1)

		await Bun.sleep(190)
		expect(mock.sentNodes.length).toBe(2)

		// Further silence should not emit additional probes once capped
		await Bun.sleep(120)
		expect(mock.sentNodes.length).toBe(2)
	})

	test("aborts pending timers and detaches listeners on socket end/close", async () => {
		const mock = createMockSocket()
		attachOfflineBatchDrainer(mock.sock, "agent_test", {
			batchSize: 5,
			pacingMs: 25,
			idleProbeMs: 40,
		})

		mock.emitPreview(25)
		for (let i = 0; i < 5; i++) {
			mock.emitOfflineFrame(i)
		}

		// Close before pacing timer triggers
		mock.ws.isOpen = false
		for (const handler of mock.endHandlers) {
			await handler(undefined)
		}

		await Bun.sleep(70)
		expect(mock.sentNodes).toHaveLength(0)
		expect(mock.ws.listenerCount("frame")).toBe(0)
		expect(mock.ws.listenerCount("CB:ib,,offline_preview")).toBe(0)
		expect(mock.ws.listenerCount("CB:ib,,offline")).toBe(0)
	})

	test("resolveStoredProtoMessage enforces requireFromMe on cached messages for Baileys v7.0.2 retry protection", async () => {
		const store = new Map<string, WAMessage>()
		store.set("120363000@g.us:INCOMING_ID", {
			key: {
				remoteJid: "120363000@g.us",
				id: "INCOMING_ID",
				fromMe: false,
			},
			message: { conversation: "hello from third party" },
		})
		store.set("120363000@g.us:OWN_ID", {
			key: {
				remoteJid: "120363000@g.us",
				id: "OWN_ID",
				fromMe: true,
			},
			message: { conversation: "hello from agent" },
		})

		const blocked = await resolveStoredProtoMessage(
			"agent_test",
			"120363000@g.us",
			"INCOMING_ID",
			store,
			{ requireFromMe: true },
		)
		expect(blocked).toBeUndefined()

		const allowedOwn = await resolveStoredProtoMessage(
			"agent_test",
			"120363000@g.us",
			"OWN_ID",
			store,
			{ requireFromMe: true },
		)
		expect(allowedOwn?.conversation).toBe("hello from agent")

		const allowedGeneral = await resolveStoredProtoMessage(
			"agent_test",
			"120363000@g.us",
			"INCOMING_ID",
			store,
		)
		expect(allowedGeneral?.conversation).toBe("hello from third party")
	})
})
