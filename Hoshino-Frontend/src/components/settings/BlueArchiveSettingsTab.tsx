import type React from "react"
import { useEffect, useState } from "react"
import {
	Gamepad2,
	Gift,
	RotateCcw,
	Save,
	Sparkles,
	Swords,
	Trophy,
} from "lucide-react"
import { API_BASE_URL } from "../../services/api"
import type { AgentBlueArchiveSettings } from "../../types"
import { SharpButton } from "../ui/SharpButton"

interface BlueArchiveSettingsTabProps {
	agentId: string
	onShowToast: (type: "success" | "error", message: string) => void
}

interface NumericFieldConfig {
	key: keyof AgentBlueArchiveSettings
	label: string
	hint: string
	min: number
	max?: number
	step?: string
	isFloat?: boolean
	fallback: number
	labelColor?: string
}

const DEFAULT_SETTINGS: AgentBlueArchiveSettings = {
	agentId: "",
	gacha3StarRate: 3.0,
	gacha2StarRate: 18.5,
	gacha1StarRate: 78.5,
	gachaSingleCost: 120,
	gachaTenCost: 1200,
	sparkCost: 200,
	dailyPyroxenes: 1200,
	dailyCredits: 250000,
	dailyResetHour: 6,
	dailyRaidTickets: 3,
	dailyBountyTickets: 3,
	duelEnabled: true,
	duelMinBet: 10,
	duelMaxBet: 5000000,
	duelFeePercent: 0,
	raidTicketsMax: 3,
	bountyTicketsMax: 3,
	raidCreditMultiplier: 1.0,
	bountyDropMultiplier: 1.0,
	bondXpMultiplier: 1.0,
	relationshipRewardPyroxenes: 20,
	birthdayRewardPyroxenes: 600,
}

const GACHA_FIELDS: NumericFieldConfig[] = [
	{
		key: "gacha3StarRate",
		label: "Rate 3★",
		hint: "Default: 3.0%",
		min: 0.1,
		max: 100,
		step: "0.1",
		isFloat: true,
		fallback: 0,
		labelColor: "var(--color-status-amber)",
	},
	{
		key: "gacha2StarRate",
		label: "Rate 2★",
		hint: "Default: 18.5%",
		min: 0.1,
		max: 100,
		step: "0.1",
		isFloat: true,
		fallback: 0,
		labelColor: "var(--color-primary-pink)",
	},
	{
		key: "gacha1StarRate",
		label: "Rate 1★",
		hint: "Default: 78.5%",
		min: 0.1,
		max: 100,
		step: "0.1",
		isFloat: true,
		fallback: 0,
		labelColor: "var(--color-accent-lavender)",
	},
	{
		key: "gachaSingleCost",
		label: "1x Pull Cost (Pyroxene)",
		hint: "Default: 120 Pyroxenes",
		min: 1,
		fallback: 120,
	},
	{
		key: "gachaTenCost",
		label: "10x Pull Cost (Pyroxene)",
		hint: "Default: 1,200 Pyroxenes",
		min: 10,
		fallback: 1200,
	},
	{
		key: "sparkCost",
		label: "Spark Pity Guarantee",
		hint: "Default: 200 pulls (.spark)",
		min: 10,
		fallback: 200,
	},
]

const DAILY_FIELDS: NumericFieldConfig[] = [
	{
		key: "dailyPyroxenes",
		label: "Daily Pyroxenes",
		hint: "Default: 1,200 Pyroxenes",
		min: 0,
		fallback: 0,
	},
	{
		key: "dailyCredits",
		label: "Daily Credits",
		hint: "Default: 250,000 Credits",
		min: 0,
		fallback: 0,
	},
	{
		key: "dailyResetHour",
		label: "Reset Hour (WIB / GMT+7)",
		hint: "Default: 06:00 WIB",
		min: 0,
		max: 23,
		fallback: 6,
	},
	{
		key: "dailyRaidTickets",
		label: "Daily Raid Tickets",
		hint: "Default: 3 tickets",
		min: 1,
		max: 10,
		fallback: 3,
	},
	{
		key: "dailyBountyTickets",
		label: "Daily Bounty Tickets",
		hint: "Default: 3 tickets",
		min: 1,
		max: 10,
		fallback: 3,
	},
]

const DUEL_FIELDS: NumericFieldConfig[] = [
	{
		key: "duelMinBet",
		label: "Minimum Bet",
		hint: "Default: 10",
		min: 1,
		fallback: 10,
	},
	{
		key: "duelMaxBet",
		label: "Maximum Bet",
		hint: "Default: 5,000,000",
		min: 100,
		fallback: 5000000,
	},
	{
		key: "duelFeePercent",
		label: "House Fee (%)",
		hint: "Winner fee deduction (Default: 0%)",
		min: 0,
		max: 50,
		step: "0.5",
		isFloat: true,
		fallback: 0,
	},
]

const PROGRESSION_FIELDS: NumericFieldConfig[] = [
	{
		key: "raidCreditMultiplier",
		label: "Raid Credit Multiplier",
		hint: "Default: 1.0x",
		min: 0.1,
		max: 10,
		step: "0.1",
		isFloat: true,
		fallback: 1.0,
	},
	{
		key: "bountyDropMultiplier",
		label: "Bounty Drop Multiplier",
		hint: "Default: 1.0x",
		min: 0.1,
		max: 10,
		step: "0.1",
		isFloat: true,
		fallback: 1.0,
	},
	{
		key: "bondXpMultiplier",
		label: "MomoTalk Bond XP Multiplier",
		hint: "Default: 1.0x",
		min: 0.1,
		max: 10,
		step: "0.1",
		isFloat: true,
		fallback: 1.0,
	},
	{
		key: "relationshipRewardPyroxenes",
		label: "MomoTalk Episode Pyroxenes",
		hint: "Default: 20 Pyroxenes",
		min: 0,
		fallback: 0,
	},
	{
		key: "birthdayRewardPyroxenes",
		label: "Student Birthday Pyroxenes",
		hint: "Default: 600 Pyroxenes (half of 10x pull, 1×/student/day)",
		min: 0,
		fallback: 600,
	},
]

/** Per-agent Blue Archive gacha drop rates, daily bonuses, PvP duel bets & economy multipliers editor. */
export const BlueArchiveSettingsTab: React.FC<BlueArchiveSettingsTabProps> = ({
	agentId,
	onShowToast,
}) => {
	const [settings, setSettings] = useState<AgentBlueArchiveSettings>({
		...DEFAULT_SETTINGS,
		agentId,
	})
	const [loading, setLoading] = useState(true)
	const [saving, setSaving] = useState(false)
	const [resetting, setResetting] = useState(false)

	useEffect(() => {
		let cancelled = false
		fetch(`${API_BASE_URL}/api/agents/${agentId}/bluearchive/settings`)
			.then((res) => res.json())
			.then((json) => {
				if (!cancelled && json.success && json.data) {
					setSettings(json.data)
				}
			})
			.catch((err) => {
				if (!cancelled) {
					onShowToast("error", `Failed to load Blue Archive settings: ${err}`)
				}
			})
			.finally(() => {
				if (!cancelled) setLoading(false)
			})
		return () => {
			cancelled = true
		}
	}, [agentId, onShowToast])

	const handleSave = async () => {
		setSaving(true)
		try {
			const res = await fetch(
				`${API_BASE_URL}/api/agents/${agentId}/bluearchive/settings`,
				{
					method: "PATCH",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify(settings),
				},
			)
			const json = await res.json()
			if (json.success) {
				setSettings(json.data)
				onShowToast("success", "Blue Archive settings saved successfully")
			} else {
				onShowToast("error", json.message || "Failed to save settings")
			}
		} catch (err) {
			onShowToast("error", `Error: ${err}`)
		} finally {
			setSaving(false)
		}
	}

	const handleReset = async () => {
		if (
			!window.confirm(
				"Are you sure you want to reset all Blue Archive settings to official SchaleDB defaults?",
			)
		) {
			return
		}

		setResetting(true)
		try {
			const res = await fetch(
				`${API_BASE_URL}/api/agents/${agentId}/bluearchive/settings/reset`,
				{ method: "POST" },
			)
			const json = await res.json()
			if (json.success) {
				setSettings(json.data)
				onShowToast(
					"success",
					"Blue Archive settings reset to defaults successfully",
				)
			} else {
				onShowToast("error", json.message || "Failed to reset settings")
			}
		} catch (err) {
			onShowToast("error", `Error: ${err}`)
		} finally {
			setResetting(false)
		}
	}

	const renderNumericGrid = (fields: NumericFieldConfig[]) => (
		<div className="settings-field-grid">
			{fields.map((field) => {
				const rawVal = settings[field.key]
				const numVal = typeof rawVal === "number" ? rawVal : field.fallback
				return (
					<div key={String(field.key)} className="modal-field">
						<label
							htmlFor={`ba-${String(field.key)}`}
							className="modal-field__label"
							style={field.labelColor ? { color: field.labelColor } : undefined}
						>
							{field.label}
						</label>
						<input
							id={`ba-${String(field.key)}`}
							type="number"
							step={field.step}
							min={field.min}
							max={field.max}
							className="sharp-input"
							value={numVal}
							onChange={(e) => {
								const parsed = field.isFloat
									? Number.parseFloat(e.target.value)
									: Number.parseInt(e.target.value, 10)
								setSettings((prev) => ({
									...prev,
									[field.key]: Number.isNaN(parsed) ? field.fallback : parsed,
								}))
							}}
						/>
						<span style={{ fontSize: "11px", color: "var(--color-text-dim)" }}>
							{field.hint}
						</span>
					</div>
				)
			})}
		</div>
	)

	const totalRates = (
		(settings.gacha3StarRate || 0) +
		(settings.gacha2StarRate || 0) +
		(settings.gacha1StarRate || 0)
	).toFixed(1)
	const ratesValid = Math.abs(Number.parseFloat(totalRates) - 100) < 0.2

	if (loading) {
		return (
			<div
				className="sharp-subcard"
				style={{
					padding: "40px",
					textAlign: "center",
					color: "var(--color-text-muted)",
				}}
			>
				Loading Blue Archive game settings...
			</div>
		)
	}

	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
			{/* Header Banner */}
			<div className="settings-banner">
				<div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
					<Gamepad2 size={22} color="var(--color-primary-pink)" />
					<div>
						<h3
							style={{
								fontSize: "15.5px",
								fontWeight: 700,
								color: "var(--color-text-main)",
							}}
						>
							Blue Archive Game Economy &amp; Mechanics
						</h3>
						<span
							style={{ fontSize: "12.5px", color: "var(--color-text-muted)" }}
						>
							Configure gacha drop rates, recruit costs, Arona daily rewards,
							raid tickets &amp; PvP arena.
						</span>
					</div>
				</div>

				<SharpButton
					variant="surface"
					size="sm"
					onClick={() => void handleReset()}
					disabled={resetting}
					title="Reset to official Blue Archive rates and values"
				>
					<RotateCcw size={14} />{" "}
					{resetting ? "Resetting..." : "Reset Defaults"}
				</SharpButton>
			</div>

			{/* Gacha Rates */}
			<div className="settings-section-card">
				<div
					style={{
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						gap: "8px",
						flexWrap: "wrap",
					}}
				>
					<h4
						style={{
							fontSize: "15px",
							fontWeight: 700,
							display: "flex",
							alignItems: "center",
							gap: "8px",
							color: "var(--color-text-main)",
						}}
					>
						<Sparkles size={17} color="var(--color-status-amber)" /> Recruitment
						Gacha Rates &amp; Costs
					</h4>
					<span
						className={`settings-badge ${ratesValid ? "settings-badge--green" : "settings-badge--red"}`}
					>
						Total: {totalRates}% {!ratesValid && "(Recommended 100%)"}
					</span>
				</div>

				<div className="settings-rate-bar">
					<div
						style={{
							width: `${Math.min(100, settings.gacha3StarRate || 0)}%`,
							background: "var(--color-status-amber)",
						}}
						title={`3★ Rate: ${settings.gacha3StarRate}%`}
					/>
					<div
						style={{
							width: `${Math.min(100, settings.gacha2StarRate || 0)}%`,
							background: "var(--color-primary-pink)",
						}}
						title={`2★ Rate: ${settings.gacha2StarRate}%`}
					/>
					<div
						style={{
							width: `${Math.min(100, settings.gacha1StarRate || 0)}%`,
							background: "var(--color-accent-lavender)",
						}}
						title={`1★ Rate: ${settings.gacha1StarRate}%`}
					/>
				</div>

				{renderNumericGrid(GACHA_FIELDS)}
			</div>

			{/* Daily Work Bonus */}
			<div className="settings-section-card">
				<h4
					style={{
						fontSize: "15px",
						fontWeight: 700,
						display: "flex",
						alignItems: "center",
						gap: "8px",
						color: "var(--color-text-main)",
					}}
				>
					<Gift size={17} color="var(--color-primary-pink)" /> Daily Work Bonus
					(.daily / Arona)
				</h4>
				{renderNumericGrid(DAILY_FIELDS)}
			</div>

			{/* PvP Duel Arena */}
			<div className="settings-section-card">
				<div
					style={{
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						gap: "12px",
					}}
				>
					<div>
						<h4
							style={{
								fontSize: "15px",
								fontWeight: 700,
								display: "flex",
								alignItems: "center",
								gap: "8px",
								color: "var(--color-text-main)",
							}}
						>
							<Swords size={17} color="var(--color-status-red)" /> Tactical PvP
							Duel Arena (.duel)
						</h4>
						<span
							style={{ fontSize: "12px", color: "var(--color-text-muted)" }}
						>
							Tactical Sensei vs. Sensei squad battles (4 Striker + 2 Special)
							with wager limits.
						</span>
					</div>

					<button
						type="button"
						role="switch"
						aria-checked={settings.duelEnabled}
						onClick={() =>
							setSettings((prev) => ({
								...prev,
								duelEnabled: !prev.duelEnabled,
							}))
						}
						className={`tactical-switch ${settings.duelEnabled ? "tactical-switch--on" : "tactical-switch--off"}`}
					>
						{settings.duelEnabled ? "ON" : "OFF"}
					</button>
				</div>

				{settings.duelEnabled && renderNumericGrid(DUEL_FIELDS)}
			</div>

			{/* Raids & Progression Multipliers */}
			<div className="settings-section-card">
				<h4
					style={{
						fontSize: "15px",
						fontWeight: 700,
						display: "flex",
						alignItems: "center",
						gap: "8px",
						color: "var(--color-text-main)",
					}}
				>
					<Trophy size={17} color="var(--color-accent-lavender)" /> Raids,
					MomoTalk &amp; Multipliers
				</h4>
				{renderNumericGrid(PROGRESSION_FIELDS)}
			</div>

			<div style={{ display: "flex", justifyContent: "flex-end" }}>
				<SharpButton
					variant="primary"
					onClick={() => void handleSave()}
					disabled={saving}
				>
					<Save size={15} />{" "}
					{saving ? "Saving Changes..." : "Save Blue Archive Settings"}
				</SharpButton>
			</div>
		</div>
	)
}
