import { useCallback, useEffect, useState } from "react"
import { API_BASE_URL } from "../../services/api"
import type { SenseiProfileItem } from "../../types"
import type {
	AgentSettingsTabId,
	AutoDeleteItem,
	BlacklistItem,
	CommandToggleItem,
	ContactItem,
	GroupSettingsItem,
	OwnerItem,
} from "./settingsTypes"

export interface SettingsToast {
	type: "success" | "error"
	message: string
}

/**
 * Centralizes asynchronous data loading, contact lookups, toast alerts, and CRUD handlers
 * across all agent settings tabs while keeping `useEffect` free of cascading setState calls.
 */
export function useAgentSettingsData(
	agentId: string,
	activeTab: AgentSettingsTabId,
) {
	const [loadedTabs, setLoadedTabs] = useState<
		Partial<Record<AgentSettingsTabId, boolean>>
	>({})
	const [toast, setToast] = useState<SettingsToast | null>(null)

	const [senseiProfiles, setSenseiProfiles] = useState<SenseiProfileItem[]>([])
	const [owners, setOwners] = useState<OwnerItem[]>([])
	const [blacklist, setBlacklist] = useState<BlacklistItem[]>([])
	const [autoDeleteList, setAutoDeleteList] = useState<AutoDeleteItem[]>([])
	const [commands, setCommands] = useState<CommandToggleItem[]>([])
	const [groups, setGroups] = useState<GroupSettingsItem[]>([])
	const [contacts, setContacts] = useState<ContactItem[]>([])

	const showToast = useCallback(
		(type: "success" | "error", message: string) => {
			setToast({ type, message })
			window.setTimeout(() => setToast(null), 3000)
		},
		[],
	)

	const applyTabPayload = useCallback(
		(tab: AgentSettingsTabId, data: unknown) => {
			if (tab === "sensei") setSenseiProfiles(data as SenseiProfileItem[])
			if (tab === "owners") setOwners(data as OwnerItem[])
			if (tab === "blacklist") setBlacklist(data as BlacklistItem[])
			if (tab === "autodelete") setAutoDeleteList(data as AutoDeleteItem[])
			if (tab === "commands") setCommands(data as CommandToggleItem[])
			if (tab === "groups") setGroups(data as GroupSettingsItem[])
		},
		[],
	)

	const fetchTabData = useCallback(
		async (tab: AgentSettingsTabId, _silent = false) => {
			if (tab === "general" || tab === "bluearchive") return
			try {
				const res = await fetch(`${API_BASE_URL}/api/agents/${agentId}/${tab}`)
				const json = await res.json()
				if (json.success) {
					applyTabPayload(tab, json.data)
				}
			} catch (err) {
				showToast("error", `Failed to load ${tab}: ${err}`)
			} finally {
				setLoadedTabs((prev) => ({ ...prev, [tab]: true }))
			}
		},
		[agentId, applyTabPayload, showToast],
	)

	useEffect(() => {
		let cancelled = false
		fetch(`${API_BASE_URL}/api/agents/${agentId}/contacts`)
			.then((res) => res.json())
			.then((json) => {
				if (!cancelled && json.success) setContacts(json.data)
			})
			.catch((err) => {
				console.warn("Failed to load contacts list:", err)
			})
		return () => {
			cancelled = true
		}
	}, [agentId])

	useEffect(() => {
		if (activeTab === "general" || activeTab === "bluearchive") return
		let cancelled = false
		fetch(`${API_BASE_URL}/api/agents/${agentId}/${activeTab}`)
			.then((res) => res.json())
			.then((json) => {
				if (!cancelled && json.success) {
					applyTabPayload(activeTab, json.data)
				}
			})
			.catch((err) => {
				if (!cancelled) {
					showToast("error", `Failed to load ${activeTab}: ${err}`)
				}
			})
			.finally(() => {
				if (!cancelled) {
					setLoadedTabs((prev) => ({ ...prev, [activeTab]: true }))
				}
			})
		return () => {
			cancelled = true
		}
	}, [activeTab, agentId, applyTabPayload, showToast])

	const loading =
		activeTab !== "general" &&
		activeTab !== "bluearchive" &&
		!loadedTabs[activeTab]

	const handleAddOwner = async (userJid: string, role: string) => {
		try {
			const res = await fetch(`${API_BASE_URL}/api/agents/${agentId}/owners`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ userJid, role }),
			})
			const json = await res.json()
			if (json.success) {
				showToast("success", "Owner added successfully")
				await fetchTabData("owners", true)
			} else {
				showToast("error", json.message)
			}
		} catch (err) {
			showToast("error", `Failed to add owner: ${err}`)
		}
	}

	const handleRemoveOwner = async (userJid: string) => {
		try {
			const res = await fetch(
				`${API_BASE_URL}/api/agents/${agentId}/owners/${encodeURIComponent(userJid)}`,
				{ method: "DELETE" },
			)
			const json = await res.json()
			if (json.success) {
				showToast("success", "Owner removed successfully")
				await fetchTabData("owners", true)
			} else {
				showToast("error", json.message)
			}
		} catch (err) {
			showToast("error", `Failed to remove owner: ${err}`)
		}
	}

	const handleAddBlacklist = async (userJid: string, reason?: string) => {
		try {
			const res = await fetch(
				`${API_BASE_URL}/api/agents/${agentId}/blacklist`,
				{
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ userJid, reason }),
				},
			)
			const json = await res.json()
			if (json.success) {
				showToast("success", "User blacklisted successfully")
				await fetchTabData("blacklist", true)
			} else {
				showToast("error", json.message)
			}
		} catch (err) {
			showToast("error", `Failed to blacklist user: ${err}`)
		}
	}

	const handleRemoveBlacklist = async (userJid: string) => {
		try {
			const res = await fetch(
				`${API_BASE_URL}/api/agents/${agentId}/blacklist/${encodeURIComponent(userJid)}`,
				{ method: "DELETE" },
			)
			const json = await res.json()
			if (json.success) {
				showToast("success", "User removed from blacklist")
				await fetchTabData("blacklist", true)
			} else {
				showToast("error", json.message)
			}
		} catch (err) {
			showToast("error", `Failed to remove from blacklist: ${err}`)
		}
	}

	const handleAddAutoDelete = async (userJid: string, groupJid?: string) => {
		try {
			const res = await fetch(
				`${API_BASE_URL}/api/agents/${agentId}/autodelete`,
				{
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ userJid, groupJid: groupJid || "*" }),
				},
			)
			const json = await res.json()
			if (json.success) {
				showToast("success", "User added to auto-delete list")
				await fetchTabData("autodelete", true)
			} else {
				showToast("error", json.message)
			}
		} catch (err) {
			showToast("error", `Failed to add auto-delete: ${err}`)
		}
	}

	const handleRemoveAutoDelete = async (
		userJid: string,
		groupJid?: string,
	) => {
		try {
			const queryParam = groupJid
				? `?groupJid=${encodeURIComponent(groupJid)}`
				: ""
			const res = await fetch(
				`${API_BASE_URL}/api/agents/${agentId}/autodelete/${encodeURIComponent(userJid)}${queryParam}`,
				{ method: "DELETE" },
			)
			const json = await res.json()
			if (json.success) {
				showToast("success", "User removed from auto-delete list")
				await fetchTabData("autodelete", true)
			} else {
				showToast("error", json.message)
			}
		} catch (err) {
			showToast("error", `Failed to remove auto-delete: ${err}`)
		}
	}

	const handleToggleCommand = async (
		commandName: string,
		status: "enabled" | "disabled",
	) => {
		try {
			setCommands((prev) =>
				prev.map((c) => (c.name === commandName ? { ...c, status } : c)),
			)

			const res = await fetch(
				`${API_BASE_URL}/api/agents/${agentId}/commands/${encodeURIComponent(commandName)}`,
				{
					method: "PATCH",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ status }),
				},
			)
			const json = await res.json()
			if (json.success) {
				showToast(
					"success",
					`Command ${commandName} ${status === "enabled" ? "enabled" : "disabled"}`,
				)
			} else {
				showToast("error", json.message)
				await fetchTabData("commands", true)
			}
		} catch (err) {
			showToast("error", `Failed to toggle command: ${err}`)
			await fetchTabData("commands", true)
		}
	}

	const handleUpdateGroupSettings = async (
		jid: string,
		data: Partial<GroupSettingsItem>,
	) => {
		try {
			setGroups((prev) =>
				prev.map((g) => (g.jid === jid ? { ...g, ...data } : g)),
			)

			const res = await fetch(
				`${API_BASE_URL}/api/agents/${agentId}/groups/${encodeURIComponent(jid)}`,
				{
					method: "PATCH",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify(data),
				},
			)
			const json = await res.json()
			if (json.success) {
				showToast("success", "Group settings updated")
			} else {
				showToast("error", json.message)
				await fetchTabData("groups", true)
			}
		} catch (err) {
			showToast("error", `Failed to update group: ${err}`)
			await fetchTabData("groups", true)
		}
	}

	return {
		loading,
		toast,
		setToast,
		showToast,
		senseiProfiles,
		owners,
		blacklist,
		autoDeleteList,
		commands,
		groups,
		contacts,
		fetchTabData,
		handleAddOwner,
		handleRemoveOwner,
		handleAddBlacklist,
		handleRemoveBlacklist,
		handleAddAutoDelete,
		handleRemoveAutoDelete,
		handleToggleCommand,
		handleUpdateGroupSettings,
	}
}
