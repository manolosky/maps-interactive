import React from 'react'
import { render, fireEvent } from '@testing-library/react'
import { USMap } from '../src/USMap'
import { EVENT_NAME } from '../src/utils'

vi.mock('../assets/us_map.svg', () => {
	const svg = `
<svg viewBox="0 0 100 60" xmlns="http://www.w3.org/2000/svg">
  <path id="CA" data-name="California" d="M10 10 L20 10 L20 20 L10 20 Z" style="fill:#f9f9f9;stroke:#000"/>
  <path id="NV" data-name="Nevada" d="M30 10 L40 10 L40 20 L30 20 Z" style="fill:#f9f9f9;stroke:#000"/>
</svg>`
	return { default: svg }
})

describe('USMap', () => {
	it('renders states and shows tooltip on hover', async () => {
		const { container } = render(<USMap customData={[{ code: 'CA', count: 1 }]} />)
		const ca = container.querySelector('path#CA') as SVGPathElement
		expect(ca).toBeTruthy()
		// Hover shows tooltip
		fireEvent.mouseEnter(ca, { clientX: 50, clientY: 50 })
		const tip = container.querySelector('.us-map-tooltip') as HTMLDivElement
		expect(tip).toBeTruthy()
		expect(tip.getAttribute('data-visible')).toBe('true')
		expect(tip.textContent).toBe('California')
	})

	it('dispatches custom event with payload on click and toggles active', async () => {
		const { container } = render(<USMap customData={[{ code: 'CA', count: 3, label: 'Test' }]} />)
		const ca = container.querySelector('path#CA') as SVGPathElement
		const handler = vi.fn()
		container.addEventListener(EVENT_NAME, handler as EventListener)
		fireEvent.click(ca)
		expect(handler).toHaveBeenCalled()
		const evt = handler.mock.calls[0][0] as CustomEvent
		expect(evt.detail.code).toBe('CA')
		expect(evt.detail.count).toBe(3)
		expect(evt.detail.label).toBe('Test')
		// Active class
		expect(ca.classList.contains('state-active') || Array.from(container.querySelectorAll('path#CA.state-active')).length > 0).toBe(true)
	})

	it('disables statesOff', async () => {
		const { container } = render(<USMap statesOff={['NV']} customData={[{ code: 'NV', count: 10 }]} />)
		const nv = container.querySelector('path#NV') as SVGPathElement
		expect(nv).toBeTruthy()
		expect(nv.style.pointerEvents).toBe('none')
	})
})


