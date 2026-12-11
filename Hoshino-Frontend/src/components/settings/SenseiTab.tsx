import type React from "react"
import { useMemo, useState } from "react"
import {
	Edit3,
	Gem,
	Layers,
	RefreshCw,
	Search,
	Sparkles,
	Trash2,
	User,
	Users,
} from "lucide-react"
import { API_BASE_URL } from "../../services/api"
import type { SenseiProfileItem } from "../../types"
import { SharpButton } from "../ui/SharpButton"
import { SharpTag } from "../ui/SharpTag"
import {
	SenseiDetailModal,
	SenseiEditBalanceModal,
} from "./SenseiDetailModal"
import { SenseiGrantPanel } from "./SenseiGrantPanel"
import {
	type SenseiInspectionData,
	formatSenseiPhone,
} from "./senseiHelpers"
import type { ContactItem } from "./settingsTypes"

interface SenseiTabProps {
	agentId: string
	profiles: SenseiProfileItem[]
	contacts?: ContactItem[]
	loading: boolean
	onRefresh: () => void
	onShowToast: (type: "success" | "error", message: string) => void
}

/** Sensei gacha player KPI summary, quick Pyroxene grant console, roster table & nested inspector modals. */
export const SenseiTab: React.FC<SenseiTabProps> = ({
	agentId,
	profiles,
	contacts = [],
	loading,
	onRefresh,
	onShowToast,
}) => {
	const [search, setSearch] = useState("")
	const [selectedSensei, setSelectedSensei] =
		useState<SenseiInspectionData | null>(null)
	const [loadingDetail, setLoadingDetail] = useState(false)
	const [isClaimingEleph, setIsClaimingEleph] = useState(false)

	const [targetType, setTargetType] = useState<
		"existing" | "contact" | "custom"
	>("existing")
	const [selectedProfileJid, setSelectedProfileJid] = useState<string>("")
	const [selectedContactJid, setSelectedContactJid] = useState<string>("")
	const [customJid, setCustomJid] = useState("")
	const [grantMode, setGrantMode] = useState<"add" | "set">("add")
	const [grantAmount, setGrantAmount] = useState<number>(1200)
	const [isGranting, setIsGranting] = useState(false)

	const [editingSensei, setEditingSensei] =
		useState<SenseiProfileItem | null>(null)
	const [editAmount, setEditAmount] = useState<number>(0)
	const [isEditing, setIsEditing] = useState(false)

	const resolvedTargetJid = useMemo(() => {
		if (targetType === "existing") {
			return selectedProfileJid || (profiles[0]?.userJid ?? "")
		}
		if (targetType === "contact") {
			return selectedContactJid
		}
		return customJid.trim()
	}, [targetType, selectedProfileJid, selectedContactJid, customJid, profiles])

	const targetProfile = useMemo(() => {
		if (!resolvedTargetJid) return null
		const cleanTarget = resolvedTargetJid
			.replace(/@.*$/, "")
			.replace(/[^0-9]/g, "")
		return (
			profiles.find(
				(p) =>
					p.userJid === resolvedTargetJid ||
					p.userJid.replace(/@.*$/, "").replace(/[^0-9]/g, "") === cleanTarget,
			) || null
		)
	}, [resolvedTargetJid, profiles])

	const filteredProfiles = useMemo(() => {
		const q = search.toLowerCase().trim()
		if (!q) return profiles
		const digits = q.replace(/[^0-9]/g, "")
		return profiles.filter((p) => {
			const jidMatch = p.userJid.toLowerCase().includes(q)
			const nameMatch = p.pushName && p.pushName.toLowerCase().includes(q)
			const phoneMatch =
				digits &&
				p.userJid.replace(/@.*$/, "").replace(/[^0-9]/g, "").includes(digits)
			return jidMatch || nameMatch || phoneMatch
		})
	}, [profiles, search])

	const inspectSensei = async (userJid: string) => {
		setLoadingDetail(true)
		try {
			const res = await fetch(
				`${API_BASE_URL}/api/agents/${agentId}/sensei/${encodeURIComponent(userJid)}`,
			)
			const json = await res.json()
			if (json.success && json.data) {
				setSelectedSensei({
					profile: json.data,
					students: json.data.students || [],
					bonds: json.data.bonds || [],
					elephSummary: json.data.elephSummary,
				})
			} else {
				onShowToast("error", "Failed to load Sensei details")
			}
		} catch (err) {
			onShowToast("error", `Error: ${err}`)
		} finally {
			setLoadingDetail(false)
		}
	}

	const handleGrantPyroxenes = async (
		userJid: string,
		amount: number,
		isSet = false,
	) => {
		if (!userJid.trim()) {
			onShowToast("error", "Please select or enter a Sensei JID/Phone number")
			return
		}
		setIsGranting(true)
		try {
			const res = await fetch(
				`${API_BASE_URL}/api/agents/${agentId}/sensei/${encodeURIComponent(userJid.trim())}/pyroxenes`,
				{
					method: "PATCH",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify(isSet ? { setAmount: amount } : { amount }),
				},
			)
			const json = await res.json()
			if (json.success) {
				const verb = isSet
					? `set to ${amount.toLocaleString()}`
					: `+${amount.toLocaleString()}`
				onShowToast("success", `Pyroxenes successfully ${verb} 💎`)
				onRefresh()
				if (selectedSensei && selectedSensei.profile.userJid === userJid) {
					await inspectSensei(userJid)
				}
			} else {
				onShowToast("error", json.message || "Failed to update Pyroxenes")
			}
		} catch (err) {
			onShowToast("error", `Network error: ${err}`)
		} finally {
			setIsGranting(false)
		}
	}

	const handleInlineSave = async () => {
		if (!editingSensei) return
		setIsEditing(true)
		try {
			await handleGrantPyroxenes(editingSensei.userJid, editAmount, true)
			setEditingSensei(null)
		} finally {
			setIsEditing(false)
		}
	}

	const handleDeleteSensei = async (userJid: string, name: string) => {
		if (
			!window.confirm(
				`Are you sure you want to reset and delete Sensei "${name}" (${userJid})?\n\nAll student collection and bond progress will be permanently erased.`,
			)
		) {
			return
		}

		try {
			const res = await fetch(
				`${API_BASE_URL}/api/agents/${agentId}/sensei/${encodeURIComponent(userJid)}`,
				{ method: "DELETE" },
			)
			const json = await res.json()
			if (json.success) {
				onShowToast("success", "Sensei profile reset successfully")
				setSelectedSensei(null)
				onRefresh()
			} else {
				onShowToast("error", json.message || "Failed to delete Sensei")
			}
		} catch (err) {
			onShowToast("error", `Error: ${err}`)
		}
	}

	const handleClaimEleph = async (userJid: string, filter?: string) => {
		setIsClaimingEleph(true)
		try {
			const res = await fetch(
				`${API_BASE_URL}/api/agents/${agentId}/sensei/${encodeURIComponent(userJid)}/claim-eleph`,
				{
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify(filter ? { filter } : {}),
				},
			)
			const json = await res.json()
			if (json.success) {
				onShowToast("success", json.message || "Claimed Elephs successfully!")
				await inspectSensei(userJid)
				onRefresh()
			} else {
				onShowToast("error", json.message || "Failed to claim Elephs")
			}
		} catch (err) {
			onShowToast("error", `Error claiming Eleph: ${err}`)
		} finally {
			setIsClaimingEleph(false)
		}
	}

	const totalPyroxenes = profiles.reduce((acc, p) => acc + (p.pyroxenes || 0), 0)
	const totalPulls = profiles.reduce((acc, p) => acc + (p.totalPulls || 0), 0)

	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
			{/* Top Summary KPI Cards */}
			<div className="modal-kpi-grid">
				<div
					className="sharp-card"
					style={{
						padding: "14px 16px",
						display: "flex",
						alignItems: "center",
						gap: "12px",
					}}
				>
					<div className="metric-card__icon metric-card__icon--pink">
						<Users size={18} />
					</div>
					<div>
						<span className="modal-field__label" style={{ display: "block" }}>
							Total Sensei Players
						</span>
						<span
							style={{
								fontSize: "19px",
								fontWeight: 700,
								color: "var(--color-text-main)",
							}}
						>
							{profiles.length} Players
						</span>
					</div>
				</div>

				<div
					className="sharp-card"
					style={{
						padding: "14px 16px",
						display: "flex",
						alignItems: "center",
						gap: "12px",
					}}
				>
					<div className="metric-card__icon metric-card__icon--lavender">
						<Gem size={18} />
					</div>
					<div>
						<span className="modal-field__label" style={{ display: "block" }}>
							Circulating Pyroxenes
						</span>
						<span
							style={{
								fontSize: "19px",
								fontWeight: 700,
								color: "var(--color-accent-lavender)",
								fontFamily: "var(--font-mono)",
							}}
						>
							{totalPyroxenes.toLocaleString()} 💎
						</span>
					</div>
				</div>

				<div
					className="sharp-card"
					style={{
						padding: "14px 16px",
						display: "flex",
						alignItems: "center",
						gap: "12px",
					}}
				>
					<div className="metric-card__icon metric-card__icon--pink">
						<Sparkles size={18} />
					</div>
					<div>
						<span className="modal-field__label" style={{ display: "block" }}>
							Total Gacha Pulls
						</span>
						<span
							style={{
								fontSize: "19px",
								fontWeight: 700,
								color: "var(--color-primary-pink)",
								fontFamily: "var(--font-mono)",
							}}
						>
							{totalPulls.toLocaleString()} Pulls
						</span>
					</div>
				</div>
			</div>

			<SenseiGrantPanel
				profiles={profiles}
				contacts={contacts}
				targetType={targetType}
				onChangeTargetType={setTargetType}
				selectedProfileJid={selectedProfileJid}
				onChangeSelectedProfileJid={setSelectedProfileJid}
				selectedContactJid={selectedContactJid}
				onChangeSelectedContactJid={setSelectedContactJid}
				customJid={customJid}
				onChangeCustomJid={setCustomJid}
				grantMode={grantMode}
				onChangeGrantMode={setGrantMode}
				grantAmount={grantAmount}
				onChangeGrantAmount={setGrantAmount}
				resolvedTargetJid={resolvedTargetJid}
				targetProfile={targetProfile}
				isGranting={isGranting}
				onSubmitGrant={() =>
					void handleGrantPyroxenes(
						resolvedTargetJid,
						grantAmount,
						grantMode === "set",
					)
				}
			/>

			{/* Search & Refresh Toolbar */}
			<div
				style={{
					display: "flex",
					gap: "10px",
					flexWrap: "wrap",
					alignItems: "center",
					justifyContent: "space-between",
				}}
			>
				<div style={{ position: "relative", minWidth: 0, flex: "1 1 220px" }}>
					<Search
						size={15}
						color="var(--color-text-dim)"
						style={{
							position: "absolute",
							left: "12px",
							top: "50%",
							transform: "translateY(-50%)",
							pointerEvents: "none",
						}}
					/>
					<input
						id="sensei-search-input"
						name="senseiSearch"
						type="text"
						className="sharp-input"
						style={{ paddingLeft: "34px" }}
						placeholder="Search by Sensei name or phone number..."
						value={search}
						onChange={(e) => setSearch(e.target.value)}
					/>
				</div>

				<SharpButton
					variant="surface"
					size="sm"
					onClick={onRefresh}
					disabled={loading}
				>
					<RefreshCw size={14} className={loading ? "spin" : ""} /> Refresh
				</SharpButton>
			</div>

			{/* Sensei Profiles Table */}
			<div className="sharp-card sharp-table-wrap">
				<table className="sharp-table">
					<thead>
						<tr>
							<th>Sensei Player</th>
							<th>Pyroxenes 💎</th>
							<th>Total Pulls</th>
							<th>Spark Pity</th>
							<th>Collection</th>
							<th style={{ textAlign: "right" }}>Actions</th>
						</tr>
					</thead>
					<tbody>
						{filteredProfiles.length === 0 ? (
							<tr>
								<td
									colSpan={6}
									style={{
										padding: "32px",
										textAlign: "center",
										color: "var(--color-text-muted)",
									}}
								>
									{loading
										? "Loading Sensei records..."
										: "No Sensei profiles found."}
								</td>
							</tr>
						) : (
							filteredProfiles.map((p) => (
								<tr key={p.userJid}>
									<td>
										<div
											style={{
												display: "flex",
												alignItems: "center",
												gap: "10px",
											}}
										>
											<div className="chat-item__avatar">
												<User size={16} />
											</div>
											<div>
												<span
													style={{
														fontWeight: 700,
														display: "block",
														color: "var(--color-text-main)",
													}}
												>
													{p.pushName || formatSenseiPhone(p.userJid)}
												</span>
												<div
													style={{
														display: "flex",
														alignItems: "center",
														gap: "6px",
													}}
												>
													<span
														style={{
															fontFamily: "var(--font-mono)",
															fontSize: "11px",
															color: "var(--color-text-dim)",
														}}
													>
														{formatSenseiPhone(p.userJid)}
													</span>
													{p.userJid.includes("@lid") && (
														<SharpTag tone="lavender">LID</SharpTag>
													)}
												</div>
											</div>
										</div>
									</td>

									<td>
										<div
											style={{
												display: "flex",
												alignItems: "center",
												gap: "6px",
											}}
										>
											<span
												style={{
													fontWeight: 700,
													color: "var(--color-primary-pink)",
													fontFamily: "var(--font-mono)",
													fontSize: "13px",
												}}
											>
												{p.pyroxenes.toLocaleString()} 💎
											</span>
											<SharpButton
												variant="surface"
												size="sm"
												iconOnly
												title="Edit balance"
												onClick={() => {
													setEditingSensei(p)
													setEditAmount(p.pyroxenes)
												}}
											>
												<Edit3 size={12} />
											</SharpButton>
										</div>
									</td>

									<td style={{ fontFamily: "var(--font-mono)" }}>
										{p.totalPulls} pulls
									</td>

									<td>
										<span
											className={`settings-badge ${p.sparkPoints >= 200 ? "settings-badge--amber" : ""}`}
										>
											{p.sparkPoints}/200 ⭐
										</span>
									</td>

									<td style={{ color: "var(--color-text-muted)" }}>
										{p.totalStudents ?? 0} Students (Rank{" "}
										{p.highestBondLevel ?? 1} ❤️)
									</td>

									<td style={{ textAlign: "right" }}>
										<div
											style={{
												display: "flex",
												gap: "6px",
												justifyContent: "flex-end",
											}}
										>
											<SharpButton
												variant="surface"
												size="sm"
												title="Quick Grant +1,200 Pyroxenes (10-pull)"
												onClick={() => void handleGrantPyroxenes(p.userJid, 1200)}
											>
												+1.2k 💎
											</SharpButton>

											<SharpButton
												variant="surface"
												size="sm"
												title="Inspect recruited students & bonds"
												onClick={() => void inspectSensei(p.userJid)}
											>
												<Layers size={13} /> View Roster
											</SharpButton>

											<SharpButton
												variant="danger"
												size="sm"
												iconOnly
												title="Reset Sensei Profile"
												onClick={() =>
													void handleDeleteSensei(
														p.userJid,
														p.pushName || formatSenseiPhone(p.userJid),
													)
												}
											>
												<Trash2 size={13} />
											</SharpButton>
										</div>
									</td>
								</tr>
							))
						)}
					</tbody>
				</table>
			</div>

			<SenseiEditBalanceModal
				sensei={editingSensei}
				editAmount={editAmount}
				isEditing={isEditing}
				onChangeAmount={setEditAmount}
				onClose={() => setEditingSensei(null)}
				onSave={() => void handleInlineSave()}
			/>

			<SenseiDetailModal
				sensei={selectedSensei}
				loadingDetail={loadingDetail}
				isClaimingEleph={isClaimingEleph}
				onClose={() => setSelectedSensei(null)}
				onQuickGrant={(jid) => void handleGrantPyroxenes(jid, 1200)}
				onClaimEleph={(jid, filter) => void handleClaimEleph(jid, filter)}
			/>
		</div>
	)
}
