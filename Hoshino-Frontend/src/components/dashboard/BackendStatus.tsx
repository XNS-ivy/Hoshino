import type React from "react"
import { StatusPill } from "../ui/StatusPill"

interface BackendStatusProps {
	isOnline: boolean
}

/** Displays live backend connectivity using the semantic sharp status pill. */
export const BackendStatus: React.FC<BackendStatusProps> = ({ isOnline }) => {
	return (
		<span title={isOnline ? "Backend Connected" : "Backend Offline"}>
			<StatusPill
				status={isOnline ? "online" : "offline"}
				label={isOnline ? "Online" : "Offline"}
			/>
		</span>
	)
}
