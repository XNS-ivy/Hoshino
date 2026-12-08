export const CATEGORY_NAMES: Record<string, string> = {
	all: "All Categories",
	bluearchive: "Blue Archive",
	downloaders: "Media Downloaders",
	utility: "Utility & Tools",
	waifuImages: "Anime Waifu",
	group: "Group Admin",
	owner: "Owner & Bot Admin",
}

export const CATEGORY_BADGE_CLASS: Record<string, string> = {
	bluearchive: "settings-badge--pink",
	downloaders: "settings-badge--lavender",
	utility: "settings-badge--green",
	waifuImages: "settings-badge--lavender",
	group: "settings-badge--amber",
	owner: "settings-badge--red",
}

export const STATUS_FILTER_OPTIONS = [
	{ id: "all", label: "All Status" },
	{ id: "enabled", label: "Enabled" },
	{ id: "disabled", label: "Disabled" },
	{ id: "customized", label: "Customized" },
] as const

export type GroupCommandStatusFilter =
	(typeof STATUS_FILTER_OPTIONS)[number]["id"]
