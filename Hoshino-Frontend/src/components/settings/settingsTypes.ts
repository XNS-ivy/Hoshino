/** Canonical tab identifiers shared between `AgentDetailPage` launchers and `AgentSettingsModal`. */
export type AgentSettingsTabId =
	| "general"
	| "bluearchive"
	| "sensei"
	| "owners"
	| "blacklist"
	| "autodelete"
	| "commands"
	| "groups"

export interface ContactItem {
	jid: string
	pushName: string | null
	phoneNumber: string
}

export interface OwnerItem {
	agentId: string
	userJid: string
	role: string
	createdAt: string
}

export interface BlacklistItem {
	agentId: string
	userJid: string
	reason: string | null
	createdAt: string
}

export interface CommandToggleItem {
	name: string
	aliases: string[]
	category: string
	description?: string
	access: string
	needAdminRegisterThisCommand: boolean
	status: "enabled" | "disabled"
}

export interface GroupSettingsItem {
	agentId: string
	jid: string
	subject?: string | null
	botEnabled: boolean
	welcomeEnabled: boolean
	goodbyeEnabled: boolean
	antiLinkEnabled?: boolean
	antiToxicEnabled?: boolean
	antiDeleteEnabled?: boolean
	customPrefix?: string | null
	customizedCommandsCount?: number
	cooldownEnabled?: boolean
	cooldownWindowMinutes?: number | null
	cooldownQuota?: number | null
	aiAutoReplyEnabled?: boolean
	aiReplyMode?: "concise" | "normal" | null
	birthdayAnnounceEnabled?: boolean
}

export interface AutoDeleteItem {
	agentId: string
	jid?: string
	userJid: string
	createdAt: string
	groupSubject?: string | null
}
