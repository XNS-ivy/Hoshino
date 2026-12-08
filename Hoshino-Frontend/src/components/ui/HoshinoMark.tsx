import type React from "react"

interface HoshinoMarkProps {
	tag?: string
	onClick?: () => void
}

/** Brand mark combining the Hoshino halo emblem, wordmark, and optional context slash tag. */
export const HoshinoMark: React.FC<HoshinoMarkProps> = ({ tag, onClick }) => {
	const content = (
		<>
			<svg
				width="28"
				height="28"
				viewBox="0 0 28 28"
				fill="none"
				aria-hidden="true"
			>
				<circle
					cx="14"
					cy="14"
					r="11.5"
					stroke="var(--color-primary-pink)"
					strokeWidth="2"
				/>
				<circle
					cx="14"
					cy="14"
					r="5.5"
					stroke="var(--color-accent-lavender)"
					strokeWidth="1.5"
					strokeDasharray="3 2"
				/>
				<path
					d="M6 14H22M14 6V22"
					stroke="var(--color-primary-pink)"
					strokeWidth="1.4"
					strokeLinecap="square"
				/>
			</svg>
			<span className="hoshino-brand__title">HOSHINO</span>
			{tag && (
				<>
					<span className="hoshino-brand__slash" aria-hidden="true" />
					<span className="hoshino-brand__tag">{tag}</span>
				</>
			)}
		</>
	)

	if (onClick) {
		return (
			<button
				type="button"
				onClick={onClick}
				className="hoshino-brand"
				style={{ background: "none", border: "none", padding: 0 }}
			>
				{content}
			</button>
		)
	}

	return <div className="hoshino-brand">{content}</div>
}
