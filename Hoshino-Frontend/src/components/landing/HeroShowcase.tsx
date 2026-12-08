import type React from "react"
import { HeroCalloutCard } from "./HeroCalloutCard"

/** Right-side Landing showcase featuring Hoshino artwork, nested parallelograms, and callouts. */
export const HeroShowcase: React.FC = () => {
	return (
		<div className="hero-showcase">
			<div className="hero-tactical-slashes" aria-hidden="true">
				<span />
				<span />
				<span />
			</div>

			<div className="hero-backplate-outer">
				<div className="hero-backplate-inner" />
				<img
					src="/hoshino-portrait.png"
					alt="Takanashi Hoshino portrait"
					className="hero-portrait-img"
				/>
			</div>

			<HeroCalloutCard
				positionClass="hero-callout--weapon"
				label="Weapon"
				value="Eye of Horus · SG"
			/>
			<HeroCalloutCard
				positionClass="hero-callout--profile"
				label="Profile"
				value="Striker · Tank"
			/>
			<HeroCalloutCard
				positionClass="hero-callout--quote"
				label="Hoshino  |  CV. Hanamori Yumiri"
				tone="lavender"
				showStar
				value={
					<>
						Uhee~ Sensei, sessions are online.
						<br />
						Ready for 93+ commands anytime.
					</>
				}
			/>
			<HeroCalloutCard
				positionClass="hero-callout--age"
				label="Age"
				value="17 · 3rd Year"
			/>
			<HeroCalloutCard
				positionClass="hero-callout--club"
				label="Club"
				value="Foreclosure Task Force"
			/>
		</div>
	)
}
