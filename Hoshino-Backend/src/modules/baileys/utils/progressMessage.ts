import type { CommandContext } from "@customTypes/command"
import type { WAMessage } from "baileys"

export interface ProgressReporter {
	/**
	 * Edits the sent status message in place, falling back to sending a new reply if editing fails.
	 */
	update: (text: string) => Promise<void>
	/**
	 * Replaces the progress message with the final completed text output (e.g., AI response or success notice).
	 */
	complete: (text: string) => Promise<void>
	/**
	 * Replaces the progress message in place with an error notice so no stale "⏳ Processing..." bubble lingers.
	 */
	fail: (text: string) => Promise<void>
	getMessageKey: () => WAMessage["key"] | undefined
}

/**
 * Sends a single status message whose content can be updated in place using WhatsApp's native message edit.
 */
export async function createProgressReporter(
	ctx: CommandContext,
	initialText: string,
): Promise<ProgressReporter> {
	let statusMsg: WAMessage | undefined
	try {
		statusMsg = await ctx.reply(initialText)
	} catch {
		statusMsg = undefined
	}

	const editOrSend = async (text: string): Promise<void> => {
		const targetKey = statusMsg?.key
		if (targetKey?.id) {
			try {
				await ctx.sock.sendMessage(ctx.jid, {
					text,
					edit: targetKey,
				})
				return
			} catch {
				// Fallback cleanly to standard reply if WhatsApp rejects edit (e.g., missing key/session edge case)
			}
		}
		await ctx.reply(text)
	}

	return {
		update: editOrSend,
		complete: editOrSend,
		fail: editOrSend,
		getMessageKey: () => statusMsg?.key,
	}
}
