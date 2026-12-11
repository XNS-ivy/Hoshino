import type React from "react"
import { BookUser } from "lucide-react"
import type { ContactItem } from "./settingsTypes"

export type { ContactItem }

interface ContactSelectorProps {
	contacts: ContactItem[]
	onSelectJid: (jid: string) => void
	themeColor?: string
}

/** Reusable saved WhatsApp contact picker pre-filling JID inputs across moderation and Sensei forms. */
export const ContactSelector: React.FC<ContactSelectorProps> = ({
	contacts,
	onSelectJid,
	themeColor = "var(--color-primary-pink)",
}) => {
	if (contacts.length === 0) return null

	const selectId = "saved-contact-selector"
	return (
		<div className="modal-field">
			<label
				htmlFor={selectId}
				className="modal-field__label"
				style={{
					color: themeColor,
					display: "flex",
					alignItems: "center",
					gap: "5px",
				}}
			>
				<BookUser size={13} /> Select from Saved Contacts (Optional)
			</label>
			<select
				id={selectId}
				name="savedContact"
				defaultValue=""
				onChange={(e) => {
					if (e.target.value) onSelectJid(e.target.value)
				}}
				className="sharp-select"
				style={{ width: "100%", borderColor: "var(--color-border-glow)" }}
			>
				<option value="">-- Select Saved Contact --</option>
				{contacts.map((c) => (
					<option key={c.jid} value={c.jid}>
						{c.pushName ? `${c.pushName} (${c.phoneNumber})` : c.jid}
					</option>
				))}
			</select>
		</div>
	)
}
