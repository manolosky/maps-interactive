import React, { useEffect, useMemo, useRef, useState } from 'react'
import type { StateCodeUS, USMapProps } from './types'
import { EVENT_NAME, getStateClass, isTwoLetterCode, toDataMap } from './utils'
// Import SVG as raw text from project root (tsup loader maps .svg to text)
// This keeps the source-of-truth in the root file provided by the user.
// @ts-expect-error - esbuild text loader returns string
import rootUSMapSvg from '../assets/us_map.svg'
import './styles.css'

const TOOLTIP_ID = 'us-map-tooltip'

export const USMap: React.FC<USMapProps> = ({
	country = 'US',
	statesOff = [],
	customData = [],
	onStateClick,
	className,
	tooltipClassName
}) => {
	const containerRef = useRef<HTMLDivElement | null>(null)
	const svgHostRef = useRef<HTMLDivElement | null>(null)
	const tooltipRef = useRef<HTMLDivElement | null>(null)
	const [activeCode, setActiveCode] = useState<StateCodeUS | null>(null)

	// Build a map for quick lookup
	const dataMap = useMemo(() => toDataMap(customData), [customData])

	// Render the base SVG once country is US
	useEffect(() => {
		if ('US' !== country) {
			// Only US is supported in v0.1
			return
		}
		if (!svgHostRef.current) return
		svgHostRef.current.innerHTML = rootUSMapSvg as string

		// Ensure tooltip element exists
		if (containerRef.current && !tooltipRef.current) {
			const tip = document.createElement('div')
			tip.id = TOOLTIP_ID
			tip.className = tooltipClassName ? tooltipClassName : 'us-map-tooltip'
			tip.setAttribute('data-visible', 'false')
			containerRef.current.appendChild(tip)
			tooltipRef.current = tip
		}

		const svg = svgHostRef.current.querySelector('svg')
		if (!svg) return

		// Style and bind events to each state path
		const paths = Array.from(svg.querySelectorAll('path'))
		for (const path of paths) {
			const codeAttr = path.getAttribute('id')
			if (!isTwoLetterCode(codeAttr)) {
				continue
			}
			const code = codeAttr
			const stateName = path.getAttribute('data-name') ?? code
			path.classList.add('us-state')
			path.setAttribute('data-state-code', code)
			path.setAttribute('data-state-name', stateName)

			// Hide or disable state if in statesOff
			if (statesOff.includes(code)) {
				path.classList.add('state-inactive')
				path.style.pointerEvents = 'none'
				path.style.opacity = '0.4'
				continue
			}

			// Set initial class based on data
			const cls = getStateClass({ code, activeCode, dataMap, statesOff })
			path.classList.add(cls)

			// Hover tooltip
			path.addEventListener('mouseenter', (e) => {
				const tip = tooltipRef.current
				if (!tip) return
				tip.textContent = stateName
				tip.setAttribute('data-visible', 'true')
				positionTooltip(e as MouseEvent, tip, containerRef.current)
			})
			path.addEventListener('mousemove', (e) => {
				const tip = tooltipRef.current
				if (!tip) return
				positionTooltip(e as MouseEvent, tip, containerRef.current)
			})
			path.addEventListener('mouseleave', () => {
				const tip = tooltipRef.current
				if (!tip) return
				tip.setAttribute('data-visible', 'false')
			})

			// Click -> activate and emit event
			path.addEventListener('click', () => {
				const datum = dataMap.get(code)
				// Ignore click on inactive states
				if (
					true === (datum?.inactive ?? false) ||
					0 === (datum?.count ?? 0)
				) {
					return
				}
				setActiveCode((prev) => (code === prev ? code : code))
				const detail = {
					code,
					name: stateName,
					count: datum?.count ?? 0,
					label: datum?.label ?? ''
				}
				const event = new CustomEvent(EVENT_NAME, {
					detail,
					bubbles: true
				})
				// Dispatch from container if possible so host apps can scope listeners
				const target = containerRef.current ?? window
				target.dispatchEvent(event)
				if (onStateClick) {
					onStateClick(code, { name: stateName, count: detail.count, label: detail.label })
				}
			})
		}
	}, [country, statesOff, customData, tooltipClassName, onStateClick]) // eslint-disable-line react-hooks/exhaustive-deps

	// Reflect active state changes in DOM classes
	useEffect(() => {
		const host = svgHostRef.current
		if (!host) return
		const svg = host.querySelector('svg')
		if (!svg) return
		const paths = Array.from(svg.querySelectorAll('path')).filter((p) => isTwoLetterCode(p.getAttribute('id')))
		for (const path of paths) {
			const code = path.getAttribute('id') as StateCodeUS
			// Reset state classes
			path.classList.remove('state-inactive', 'state-default', 'state-active')
			const cls = getStateClass({ code, activeCode, dataMap, statesOff })
			path.classList.add(cls)
		}
	}, [activeCode, dataMap, statesOff])

	return (
		<div ref={containerRef} className={['us-map-container', className].filter(Boolean).join(' ')}>
			<div ref={svgHostRef} />
		</div>
	)
}

function positionTooltip(e: MouseEvent, tip: HTMLDivElement, container: HTMLElement | null): void {
	// Basic positioning with clamping to container bounds
	const offset = 12
	const cx = e.clientX
	const cy = e.clientY
	const contRect = (container ?? document.body).getBoundingClientRect()
	let left = cx - contRect.left
	let top = cy - contRect.top - offset
	// Clamp within container
	left = Math.max(0, Math.min(left, contRect.width))
	top = Math.max(0, Math.min(top, contRect.height))
	tip.style.left = `${left}px`
	tip.style.top = `${top}px`
}


