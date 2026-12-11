import type { MessageType } from "@repositories/message.repository"
import {
	type AnyMessageContent,
	getInteractiveResponse,
	normalizeMessageContent,
	type proto,
} from "baileys"

/**
 * Parses an incoming Baileys proto.IMessage object into a normalized MessageType and contentData payload using guard clauses.
 */
export function parseIncomingMessage(message: proto.IMessage): {
	messageType: MessageType
	contentData: Record<string, unknown>
} {
	const outerEdited =
		message.editedMessage?.message ||
		message.protocolMessage?.editedMessage ||
		message.ephemeralMessage?.message?.editedMessage?.message ||
		message.ephemeralMessage?.message?.protocolMessage?.editedMessage
	const inner = normalizeMessageContent(message) || message

	const editedInner =
		outerEdited ||
		inner.editedMessage?.message ||
		inner.protocolMessage?.editedMessage
	if (editedInner) {
		const innerParsed = parseIncomingMessage(editedInner)
		return {
			messageType: innerParsed.messageType,
			contentData: {
				...innerParsed.contentData,
				edited: true,
			},
		}
	}

	if (inner.conversation) {
		return {
			messageType: "text",
			contentData: { text: inner.conversation },
		}
	}

	if (inner.extendedTextMessage?.text) {
		return {
			messageType: "text",
			contentData: { text: inner.extendedTextMessage.text },
		}
	}

	if (inner.imageMessage) {
		return {
			messageType: "image",
			contentData: {
				caption: inner.imageMessage.caption,
				mimetype: inner.imageMessage.mimetype,
			},
		}
	}

	const videoOrPtv = inner.videoMessage || inner.ptvMessage
	if (videoOrPtv) {
		return {
			messageType: "video",
			contentData: {
				caption: videoOrPtv.caption,
				mimetype: videoOrPtv.mimetype,
				...(inner.ptvMessage ? { ptv: true } : {}),
			},
		}
	}

	if (inner.audioMessage) {
		return {
			messageType: "audio",
			contentData: {
				mimetype: inner.audioMessage.mimetype,
			},
		}
	}

	if (inner.documentMessage) {
		return {
			messageType: "document",
			contentData: {
				fileName: inner.documentMessage.fileName,
				mimetype: inner.documentMessage.mimetype,
			},
		}
	}

	if (inner.locationMessage) {
		return {
			messageType: "location",
			contentData: {
				degreesLatitude: inner.locationMessage.degreesLatitude,
				degreesLongitude: inner.locationMessage.degreesLongitude,
				name: inner.locationMessage.name,
				address: inner.locationMessage.address,
			},
		}
	}

	const resolvedSticker =
		inner.stickerMessage || inner.audioStickerMessage?.message?.stickerMessage
	if (resolvedSticker) {
		return {
			messageType: "sticker",
			contentData: {
				mimetype: resolvedSticker.mimetype || "image/webp",
			},
		}
	}

	if (inner.contactMessage) {
		return {
			messageType: "contact",
			contentData: {
				displayName: inner.contactMessage.displayName,
				vcard: inner.contactMessage.vcard,
			},
		}
	}

	if (inner.reactionMessage) {
		return {
			messageType: "reaction",
			contentData: {
				text: inner.reactionMessage.text,
			},
		}
	}

	const pollCreation =
		inner.pollCreationMessage ||
		inner.pollCreationMessageV2 ||
		inner.pollCreationMessageV3
	if (pollCreation) {
		return {
			messageType: "poll",
			contentData: {
				text: pollCreation.name || "Poll",
				name: pollCreation.name,
				options: (pollCreation.options || []).map((o) => o.optionName || ""),
			},
		}
	}

	if (inner.eventMessage) {
		return {
			messageType: "event",
			contentData: {
				text: inner.eventMessage.name || "Event",
				name: inner.eventMessage.name,
				description: inner.eventMessage.description,
			},
		}
	}

	if (inner.albumMessage) {
		return {
			messageType: "other",
			contentData: {
				text: `🖼️ Media Album (${inner.albumMessage.expectedImageCount || 0} photos, ${inner.albumMessage.expectedVideoCount || 0} videos)`,
			},
		}
	}

	if (inner.pinInChatMessage) {
		return {
			messageType: "other",
			contentData: {
				text:
					inner.pinInChatMessage.type === 1
						? "📌 Pinned a message"
						: "📌 Unpinned a message",
			},
		}
	}

	const interactiveReply = getInteractiveResponse(inner)
	if (interactiveReply) {
		const label =
			("text" in interactiveReply ? interactiveReply.text : undefined) ||
			("title" in interactiveReply ? interactiveReply.title : undefined) ||
			interactiveReply.id ||
			interactiveReply.type
		return {
			messageType: "text",
			contentData: {
				text: label,
				interactiveType: interactiveReply.type,
				...(interactiveReply.id ? { buttonId: interactiveReply.id } : {}),
			},
		}
	}

	if (inner.interactiveMessage || inner.buttonsMessage || inner.listMessage) {
		const interactiveText =
			inner.interactiveMessage?.body?.text ||
			inner.interactiveMessage?.header?.title ||
			inner.buttonsMessage?.contentText ||
			inner.listMessage?.description ||
			inner.listMessage?.title ||
			"Interactive Message"
		return {
			messageType: "text",
			contentData: {
				text: interactiveText,
				interactive: true,
			},
		}
	}

	return {
		messageType: "other",
		contentData: {},
	}
}

/**
 * Extracts quoted message context info if the message is replying to another message.
 */
export function extractQuotedContext(
	message: proto.IMessage,
): Record<string, unknown> | undefined {
	const contextInfo =
		message.extendedTextMessage?.contextInfo ||
		message.imageMessage?.contextInfo ||
		message.videoMessage?.contextInfo ||
		message.audioMessage?.contextInfo ||
		message.documentMessage?.contextInfo ||
		message.stickerMessage?.contextInfo ||
		message.audioStickerMessage?.message?.stickerMessage?.contextInfo

	if (!contextInfo?.quotedMessage) {
		return undefined
	}

	const qM =
		normalizeMessageContent(contextInfo.quotedMessage) ||
		contextInfo.quotedMessage
	const quotedPoll =
		qM.pollCreationMessage ||
		qM.pollCreationMessageV2 ||
		qM.pollCreationMessageV3
	const quotedText =
		qM.conversation ||
		qM.extendedTextMessage?.text ||
		qM.imageMessage?.caption ||
		qM.videoMessage?.caption ||
		qM.ptvMessage?.caption ||
		(quotedPoll ? `📊 Poll: ${quotedPoll.name || "Poll"}` : "") ||
		(qM.eventMessage ? `📅 Event: ${qM.eventMessage.name || "Event"}` : "") ||
		(qM.stickerMessage || qM.audioStickerMessage?.message?.stickerMessage
			? "🧩 Sticker"
			: "") ||
		(qM.ptvMessage ? "🎥 Video Note" : "") ||
		(qM.audioMessage ? "🎵 Audio" : "") ||
		(qM.documentMessage ? "📄 Document" : "") ||
		(qM.locationMessage ? "📍 Location" : "") ||
		"Quoted Message"

	return {
		id: contextInfo.stanzaId,
		participant: contextInfo.participant,
		text: quotedText,
	}
}

/**
 * Parses outgoing message content in sendMessage into normalized MessageType and contentData payload.
 */
export function parseOutgoingContent(content: AnyMessageContent): {
	messageType: MessageType
	contentData: Record<string, unknown>
} {
	if ("text" in content && typeof content.text === "string") {
		return {
			messageType: "text",
			contentData: {
				text: content.text,
				...(content.edit ? { edited: true } : {}),
			},
		}
	}

	if ("image" in content) {
		return {
			messageType: "image",
			contentData:
				typeof content.caption === "string" ? { caption: content.caption } : {},
		}
	}

	if ("video" in content) {
		return {
			messageType: "video",
			contentData: {
				...(typeof content.caption === "string"
					? { caption: content.caption }
					: {}),
				...(content.ptv ? { ptv: true } : {}),
			},
		}
	}

	if ("audio" in content) {
		const seconds =
			typeof (content as { seconds?: unknown }).seconds === "number"
				? (content as { seconds: number }).seconds
				: undefined
		return {
			messageType: "audio",
			contentData: {
				ptt: Boolean(content.ptt),
				...(seconds !== undefined ? { seconds } : {}),
			},
		}
	}

	if ("sticker" in content) {
		return {
			messageType: "sticker",
			contentData: {
				mimetype: "image/webp",
			},
		}
	}

	if ("document" in content) {
		return {
			messageType: "document",
			contentData: {
				fileName:
					typeof content.fileName === "string" ? content.fileName : undefined,
				caption:
					typeof content.caption === "string" ? content.caption : undefined,
			},
		}
	}

	if ("location" in content && content.location) {
		return {
			messageType: "location",
			contentData: {
				degreesLatitude: content.location.degreesLatitude,
				degreesLongitude: content.location.degreesLongitude,
				name: content.location.name,
				address: content.location.address,
			},
		}
	}

	if ("contacts" in content && content.contacts) {
		return {
			messageType: "contact",
			contentData: {
				displayName: content.contacts.displayName,
			},
		}
	}

	if ("react" in content && content.react) {
		return {
			messageType: "reaction",
			contentData: {
				text: content.react.text || "",
				targetMsgId: content.react.key?.id || undefined,
			},
		}
	}

	if ("poll" in content && content.poll) {
		return {
			messageType: "poll",
			contentData: {
				text: content.poll.name,
				name: content.poll.name,
				options: content.poll.values,
				selectableCount: content.poll.selectableCount ?? 1,
			},
		}
	}

	if ("event" in content && content.event) {
		return {
			messageType: "event",
			contentData: {
				text: content.event.name,
				name: content.event.name,
				description: content.event.description,
			},
		}
	}

	if ("album" in content && content.album) {
		return {
			messageType: "other",
			contentData: {
				text: `🖼️ Media Album (${content.album.expectedImageCount || 0} photos, ${content.album.expectedVideoCount || 0} videos)`,
			},
		}
	}

	if ("pin" in content && content.pin) {
		return {
			messageType: "other",
			contentData: {
				text:
					content.type === 1 ? "📌 Pinned a message" : "📌 Unpinned a message",
			},
		}
	}

	if ("delete" in content && content.delete) {
		return {
			messageType: "other",
			contentData: {
				deleted: true,
				text: "🗑️ Deleted a message",
			},
		}
	}

	if ("interactive" in content && content.interactive) {
		return {
			messageType: "text",
			contentData: {
				text:
					content.interactive.body ||
					content.interactive.header?.title ||
					"Interactive Message",
				interactive: true,
			},
		}
	}

	if ("replyButtons" in content && content.replyButtons) {
		return {
			messageType: "text",
			contentData: {
				text: content.replyButtons.body || "Buttons Message",
				interactive: true,
			},
		}
	}

	if ("list" in content && content.list) {
		return {
			messageType: "text",
			contentData: {
				text: content.list.body || content.list.title || "List Message",
				interactive: true,
			},
		}
	}

	if ("buttonReply" in content && content.buttonReply) {
		return {
			messageType: "text",
			contentData: {
				text: content.buttonReply.displayText || content.buttonReply.id,
				buttonId: content.buttonReply.id,
			},
		}
	}

	if ("nativeFlowResponse" in content && content.nativeFlowResponse) {
		return {
			messageType: "text",
			contentData: {
				text:
					content.nativeFlowResponse.body || content.nativeFlowResponse.name,
			},
		}
	}

	return {
		messageType: "other",
		contentData: {},
	}
}
