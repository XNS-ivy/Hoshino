import type {
	ElephSummary,
	SenseiBondItem,
	SenseiProfileItem,
	SenseiStudentItem,
} from "../../types"

export interface SenseiInspectionData {
	profile: SenseiProfileItem
	students: SenseiStudentItem[]
	bonds: SenseiBondItem[]
	elephSummary?: ElephSummary
}

export const GRANT_PRESETS = [
	{ label: "+1.2k (10-Pull)", val: 1200 },
	{ label: "+6k (50-Pull)", val: 6000 },
	{ label: "+12k (100-Pull)", val: 12000 },
	{ label: "+24k (Spark 200)", val: 24000 },
]

/** Extracts numeric digits from a WhatsApp JID into a readable `+phone` label. */
export function formatSenseiPhone(jid: string): string {
	const raw = (jid.split("@")[0] ?? "").replace(/[^0-9]/g, "")
	return raw ? `+${raw}` : jid
}
