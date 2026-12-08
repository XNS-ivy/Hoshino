import type React from "react"
import { Check, Gem, Heart, Sparkles, Users } from "lucide-react"
import type { SenseiProfileItem } from "../../types"
import { ModalShell } from "../ui/ModalShell"
import { SharpButton } from "../ui/SharpButton"
import {
	type SenseiInspectionData,
	formatSenseiPhone,
} from "./senseiHelpers"

interface SenseiEditBalanceModalProps {
	sensei: SenseiProfileItem | null
	editAmount: number
	isEditing: boolean
	onChangeAmount: (amount: number) => void
	onClose: () => void
	onSave: () => void
}

/** Nested modal dialog allowing admins to set a Sensei player's exact Pyroxene balance. */
export const SenseiEditBalanceModal: React.FC<SenseiEditBalanceModalProps> = ({
	sensei,
	editAmount,
	isEditing,
	onChangeAmount,
	onClose,
	onSave,
}) => {
	if (!sensei) return null

	return (
		<ModalShell
			title="Edit Sensei Pyroxenes"
			eyebrow="SEC-10 // PYROXENES"
			subtitle={sensei.pushName || formatSenseiPhone(sensei.userJid)}
			size="sm"
			nested
			onClose={() => {
				if (!isEditing) onClose()
			}}
			footer={
				<div
					style={{
						width: "100%",
						display: "flex",
						justifyContent: "flex-end",
						gap: "10px",
					}}
				>
					<SharpButton variant="surface" onClick={onClose} disabled={isEditing}>
						Cancel
					</SharpButton>
					<SharpButton
						variant="primary"
						onClick={onSave}
						disabled={isEditing}
					>
						<Check size={15} /> {isEditing ? "Saving..." : "Save Balance"}
					</SharpButton>
				</div>
			}
		>
			<div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
				<p style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>
					Setting exact balance for{" "}
					<strong style={{ color: "var(--color-text-main)" }}>
						{sensei.pushName || formatSenseiPhone(sensei.userJid)}
					</strong>
				</p>

				<div className="modal-field">
					<label htmlFor="edit-pyroxene-amount" className="modal-field__label">
						Pyroxenes Amount (💎)
					</label>
					<input
						id="edit-pyroxene-amount"
						type="number"
						className="sharp-input"
						style={{
							fontFamily: "var(--font-mono)",
							fontSize: "16px",
							fontWeight: 700,
							color: "var(--color-primary-pink)",
						}}
						value={editAmount}
						onChange={(e) => onChangeAmount(Number(e.target.value))}
					/>
				</div>
			</div>
		</ModalShell>
	)
}

interface SenseiDetailModalProps {
	sensei: SenseiInspectionData | null
	loadingDetail: boolean
	isClaimingEleph: boolean
	onClose: () => void
	onQuickGrant: (userJid: string) => void
	onClaimEleph: (userJid: string, filter?: string) => void
}

/** Nested inspection modal displaying Sensei Eleph recycling summary, recruited roster, and MomoTalk bonds. */
export const SenseiDetailModal: React.FC<SenseiDetailModalProps> = ({
	sensei,
	loadingDetail,
	isClaimingEleph,
	onClose,
	onQuickGrant,
	onClaimEleph,
}) => {
	if (!sensei) return null

	const displayName =
		sensei.profile.pushName || formatSenseiPhone(sensei.profile.userJid)

	return (
		<ModalShell
			title={`Sensei: ${displayName}`}
			eyebrow="SEC-10 // ROSTER INSPECTOR"
			subtitle={`ID: ${sensei.profile.userJid} • Balance: ${sensei.profile.pyroxenes.toLocaleString()} 💎 • Spark: ${sensei.profile.sparkPoints}/200 ⭐`}
			size="md"
			nested
			onClose={onClose}
			headerExtra={
				<SharpButton
					variant="surface"
					size="sm"
					onClick={() => onQuickGrant(sensei.profile.userJid)}
				>
					+1.2k 💎
				</SharpButton>
			}
		>
			<div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
				{loadingDetail && (
					<div
						className="sharp-subcard"
						style={{
							textAlign: "center",
							padding: "20px",
							color: "var(--color-text-muted)",
						}}
					>
						Loading sensei details...
					</div>
				)}

				{sensei.elephSummary && sensei.elephSummary.totalEleph > 0 && (
					<div className="settings-section-card" style={{ borderColor: "var(--color-border-glow)" }}>
						<div
							style={{
								display: "flex",
								alignItems: "center",
								justifyContent: "space-between",
								flexWrap: "wrap",
								gap: "10px",
							}}
						>
							<div>
								<h4
									style={{
										fontSize: "14.5px",
										fontWeight: 700,
										color: "var(--color-primary-pink)",
										display: "flex",
										alignItems: "center",
										gap: "6px",
									}}
								>
									<Sparkles size={15} /> Schale Eleph Exchange Available
								</h4>
								<span
									style={{
										fontSize: "12.5px",
										color: "var(--color-text-muted)",
										display: "block",
										marginTop: "2px",
									}}
								>
									Convert duplicate student Elephs into Pyroxenes at 20 💎 per
									Eleph.
								</span>
							</div>
							<SharpButton
								variant="primary"
								size="sm"
								disabled={isClaimingEleph}
								onClick={() => onClaimEleph(sensei.profile.userJid)}
							>
								<Gem size={14} />
								{isClaimingEleph
									? "Claiming..."
									: `Claim All (+${sensei.elephSummary.totalPyroxenes.toLocaleString()} 💎)`}
							</SharpButton>
						</div>

						<div className="modal-kpi-grid">
							<div className="sharp-subcard">
								<span
									className="modal-field__label"
									style={{ display: "block" }}
								>
									Total Eleph
								</span>
								<strong
									style={{
										fontSize: "15px",
										color: "var(--color-primary-pink)",
										fontFamily: "var(--font-mono)",
									}}
								>
									{sensei.elephSummary.totalEleph} Eleph
								</strong>
								<span
									style={{
										fontSize: "11px",
										color: "var(--color-text-dim)",
										display: "block",
									}}
								>
									({sensei.elephSummary.totalDuplicates} dupes)
								</span>
							</div>

							<div
								className="sharp-subcard"
								style={{ borderColor: "var(--color-status-amber-border)" }}
							>
								<span
									className="modal-field__label"
									style={{
										display: "block",
										color: "var(--color-status-amber)",
									}}
								>
									3★ (+600💎/ea)
								</span>
								<strong
									style={{
										fontSize: "15px",
										color: "var(--color-status-amber)",
										fontFamily: "var(--font-mono)",
									}}
								>
									{sensei.elephSummary.breakdown.threeStar.eleph} Eleph
								</strong>
								<span
									style={{
										fontSize: "11px",
										color: "var(--color-text-dim)",
										display: "block",
									}}
								>
									{sensei.elephSummary.breakdown.threeStar.duplicates} dupes • +
									{sensei.elephSummary.breakdown.threeStar.pyroxenes.toLocaleString()}{" "}
									💎
								</span>
							</div>

							<div
								className="sharp-subcard"
								style={{ borderColor: "rgba(192, 132, 252, 0.35)" }}
							>
								<span
									className="modal-field__label"
									style={{
										display: "block",
										color: "var(--color-accent-lavender)",
									}}
								>
									2★ (+200💎/ea)
								</span>
								<strong
									style={{
										fontSize: "15px",
										color: "var(--color-accent-lavender)",
										fontFamily: "var(--font-mono)",
									}}
								>
									{sensei.elephSummary.breakdown.twoStar.eleph} Eleph
								</strong>
								<span
									style={{
										fontSize: "11px",
										color: "var(--color-text-dim)",
										display: "block",
									}}
								>
									{sensei.elephSummary.breakdown.twoStar.duplicates} dupes • +
									{sensei.elephSummary.breakdown.twoStar.pyroxenes.toLocaleString()}{" "}
									💎
								</span>
							</div>

							<div className="sharp-subcard">
								<span
									className="modal-field__label"
									style={{ display: "block" }}
								>
									1★ (+20💎/ea)
								</span>
								<strong
									style={{
										fontSize: "15px",
										color: "var(--color-text-main)",
										fontFamily: "var(--font-mono)",
									}}
								>
									{sensei.elephSummary.breakdown.oneStar.eleph} Eleph
								</strong>
								<span
									style={{
										fontSize: "11px",
										color: "var(--color-text-dim)",
										display: "block",
									}}
								>
									{sensei.elephSummary.breakdown.oneStar.duplicates} dupes • +
									{sensei.elephSummary.breakdown.oneStar.pyroxenes.toLocaleString()}{" "}
									💎
								</span>
							</div>
						</div>
					</div>
				)}

				{/* Recruited Students Grid */}
				<div>
					<h4
						style={{
							fontSize: "14px",
							fontWeight: 700,
							marginBottom: "10px",
							display: "flex",
							alignItems: "center",
							gap: "6px",
							color: "var(--color-text-main)",
						}}
					>
						<Users size={15} color="var(--color-primary-pink)" /> Recruited
						Students ({sensei.students.length})
					</h4>

					{sensei.students.length === 0 ? (
						<p
							className="sharp-subcard"
							style={{
								fontSize: "13px",
								color: "var(--color-text-muted)",
								fontStyle: "italic",
							}}
						>
							No students recruited yet.
						</p>
					) : (
						<div className="sensei-student-grid">
							{sensei.students.map((s) => (
								<div
									key={s.studentId}
									className={`sensei-student-card ${s.starGrade === 3 ? "sensei-student-card--ssr" : ""}`}
								>
									<img
										src={`https://schaledb.com/images/student/icon/${s.studentId}.webp`}
										alt={s.studentName}
										style={{
											width: "48px",
											height: "48px",
											borderRadius: "var(--radius-callout-chip)",
											margin: "0 auto 6px",
											display: "block",
											objectFit: "cover",
										}}
										onError={(e) => {
											e.currentTarget.style.display = "none"
										}}
									/>
									<span
										style={{
											fontSize: "12.5px",
											fontWeight: 700,
											display: "block",
											color: "var(--color-text-main)",
											whiteSpace: "nowrap",
											overflow: "hidden",
											textOverflow: "ellipsis",
										}}
									>
										{s.studentName}
									</span>
									<span
										style={{
											fontSize: "11px",
											color: "var(--color-status-amber)",
											display: "block",
										}}
									>
										{"★".repeat(s.starGrade)}
									</span>
									{s.count > 1 && (
										<div style={{ marginTop: "6px" }}>
											<span
												style={{
													fontFamily: "var(--font-mono)",
													fontSize: "10.5px",
													color: "var(--color-primary-pink)",
													display: "block",
													marginBottom: "4px",
												}}
											>
												+
												{(s.count - 1) *
													(s.starGrade === 3
														? 30
														: s.starGrade === 2
															? 10
															: 1)}{" "}
												Eleph
											</span>
											<SharpButton
												variant="surface"
												size="sm"
												disabled={isClaimingEleph}
												onClick={() =>
													onClaimEleph(
														sensei.profile.userJid,
														String(s.studentId),
													)
												}
												title={`Convert duplicate ${s.studentName} to Pyroxenes`}
											>
												Claim +
												{(
													(s.count - 1) *
													(s.starGrade === 3
														? 30
														: s.starGrade === 2
															? 10
															: 1) *
													20
												).toLocaleString()}{" "}
												💎
											</SharpButton>
										</div>
									)}
								</div>
							))}
						</div>
					)}
				</div>

				{/* MomoTalk Bonds */}
				<div>
					<h4
						style={{
							fontSize: "14px",
							fontWeight: 700,
							marginBottom: "10px",
							display: "flex",
							alignItems: "center",
							gap: "6px",
							color: "var(--color-text-main)",
						}}
					>
						<Heart size={15} color="var(--color-primary-pink)" /> MomoTalk Bond
						Levels ({sensei.bonds.length})
					</h4>

					{sensei.bonds.length === 0 ? (
						<p
							className="sharp-subcard"
							style={{
								fontSize: "13px",
								color: "var(--color-text-muted)",
								fontStyle: "italic",
							}}
						>
							No MomoTalk interactions recorded yet.
						</p>
					) : (
						<div
							style={{ display: "flex", flexDirection: "column", gap: "8px" }}
						>
							{sensei.bonds.map((b) => (
								<div key={b.studentId} className="settings-item-row">
									<div>
										<span
											style={{
												fontWeight: 700,
												fontSize: "13px",
												color: "var(--color-text-main)",
											}}
										>
											{b.studentName}
										</span>
										<span
											style={{
												fontSize: "11.5px",
												color: "var(--color-text-dim)",
												display: "block",
											}}
										>
											Total Talks: {b.totalTalks}
										</span>
									</div>
									<div style={{ textAlign: "right" }}>
										<span
											style={{
												fontWeight: 700,
												color: "var(--color-primary-pink)",
												fontSize: "13px",
											}}
										>
											Rank {b.bondLevel} {"❤️".repeat(Math.min(b.bondLevel, 5))}
										</span>
										<span
											style={{
												fontFamily: "var(--font-mono)",
												fontSize: "11px",
												color: "var(--color-text-dim)",
												display: "block",
											}}
										>
											{b.bondExp} EXP
										</span>
									</div>
								</div>
							))}
						</div>
					)}
				</div>
			</div>
		</ModalShell>
	)
}
