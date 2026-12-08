import type React from "react"
import { CheckCircle2, Clock, Key, Server } from "lucide-react"
import type { Agent } from "../../types"
import { MetricCard } from "./MetricCard"

interface MetricsSummaryProps {
	agents: Agent[]
}

/** Four-column agent telemetry summary bar matching Page 2 (`10916`). */
export const MetricsSummary: React.FC<MetricsSummaryProps> = ({ agents }) => {
	const totalAgents = agents.length
	const connectedCount = agents.filter((a) => a.status === "connected").length
	const authRequiredCount = agents.filter(
		(a) => a.status === "pairing_code" || a.status === "qr_code",
	).length
	const disconnectedCount = agents.filter(
		(a) => a.status === "disconnected",
	).length

	return (
		<section className="metrics-grid-4" aria-label="Agent summary metrics">
			<MetricCard
				title="Total Agents"
				value={totalAgents}
				icon={<Server size={18} />}
				accentTone="pink"
			/>
			<MetricCard
				title="Connected"
				value={connectedCount}
				icon={<CheckCircle2 size={18} />}
				accentTone="green"
			/>
			<MetricCard
				title="Auth Required"
				value={authRequiredCount}
				icon={<Key size={18} />}
				accentTone="lavender"
			/>
			<MetricCard
				title="Disconnected"
				value={disconnectedCount}
				icon={<Clock size={18} />}
				accentTone="red"
			/>
		</section>
	)
}
