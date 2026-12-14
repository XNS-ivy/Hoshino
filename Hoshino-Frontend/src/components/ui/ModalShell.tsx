import type React from "react"
import { useEffect, useId, useRef } from "react"
import { createPortal } from "react-dom"
import { X } from "lucide-react"
import {
	hasActiveModals,
	isTopModalToken,
	pushModalToken,
	removeModalToken,
} from "./modalStack"
import { SharpButton } from "./SharpButton"
import { SharpTag } from "./SharpTag"

interface ModalShellProps {
	title: string
	subtitle?: string
	eyebrow?: string
	size?: "sm" | "md" | "lg" | "full"
	nested?: boolean
	flushBody?: boolean
	headerExtra?: React.ReactNode
	footer?: React.ReactNode
	onClose: () => void
	children: React.ReactNode
}

/**
 * Unified modal container matching Page 4 `Sharp Modal Window` on desktop
 * and bottom sheet presentation on mobile viewports, with stacked Escape handling.
 */
export const ModalShell: React.FC<ModalShellProps> = ({
	title,
	subtitle,
	eyebrow,
	size = "lg",
	nested = false,
	flushBody = false,
	headerExtra,
	footer,
	onClose,
	children,
}) => {
	const modalId = useId()
	const onCloseRef = useRef(onClose)

	useEffect(() => {
		onCloseRef.current = onClose
	}, [onClose])

	useEffect(() => {
		pushModalToken(modalId)
		const previousOverflow = document.body.style.overflow
		document.body.style.overflow = "hidden"

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key !== "Escape") return
			if (!isTopModalToken(modalId)) return
			event.stopPropagation()
			onCloseRef.current()
		}

		window.addEventListener("keydown", handleKeyDown)
		return () => {
			window.removeEventListener("keydown", handleKeyDown)
			removeModalToken(modalId)
			if (!hasActiveModals()) {
				document.body.style.overflow = previousOverflow
			}
		}
	}, [modalId])

	const sizeClass = `modal-window--${size}`

	const modalContent = (
		<div
			className={`modal-backdrop ${nested ? "modal-backdrop--nested" : ""}`}
			role="presentation"
			onClick={(event) => {
				if (event.target === event.currentTarget) {
					onClose()
				}
			}}
		>
			<div
				className={`modal-window ${sizeClass}`}
				role="dialog"
				aria-modal="true"
				aria-label={title}
			>
				<div style={{ padding: "12px 24px 0" }}>
					<span className="sharp-blade" aria-hidden="true" />
				</div>

				<div className="modal-window__header">
					<div className="modal-window__title-group">
						<div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
							{eyebrow && <SharpTag tone="pink">{eyebrow}</SharpTag>}
							<h2 style={{ fontSize: "1.15rem", fontWeight: 700, color: "var(--color-text-main)" }}>
								{title}
							</h2>
						</div>
						{subtitle && (
							<p style={{ fontSize: "0.82rem", color: "var(--color-text-muted)" }}>
								{subtitle}
							</p>
						)}
					</div>

					{headerExtra && (
						<div className="modal-window__header-extra">{headerExtra}</div>
					)}

					<div className="modal-window__close">
						<SharpButton
							variant="surface"
							size="sm"
							iconOnly
							onClick={onClose}
							aria-label={`Close ${title}`}
							title="Close (Escape)"
						>
							<X size={16} />
						</SharpButton>
					</div>
				</div>

				<div
					className={`modal-window__body ${flushBody ? "modal-window__body--flush" : ""}`}
				>
					{children}
				</div>

				{footer && <div className="modal-window__footer">{footer}</div>}
			</div>
		</div>
	)

	return typeof document !== "undefined" ? createPortal(modalContent, document.body) : modalContent
}
