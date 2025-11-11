# @manuel/maps

Interactive SVG map package (US v0.1) with React + TypeScript.

- Hover: shows tooltip with state name
- Click: dispatches a CustomEvent with `{ code, name, count, label }`
- State status: `inactive` (count=0 or inactive=true), `default` (count>0), `active` (clicked)

## Installation

```bash
npm install @manuel/maps
```

## React Usage

```tsx
import { USMap, EVENT_NAME } from '@manuel/maps'

export function App() {
  return (
    <USMap
      country="US"
      statesOff={['AK', 'HI']}
      customData={[
        { code: 'CA', count: 3, label: 'California count' },
        { code: 'NY', count: 0, label: 'No data', inactive: true }
      ]}
      onStateClick={(code, payload) => {
        console.log('Clicked', code, payload)
      }}
    />
  )
}

window.addEventListener(EVENT_NAME, (e: any) => {
  console.log('Custom event', e.detail)
})
```

## Vanilla (imperative) Usage

```ts
import { renderUSMap, EVENT_NAME } from '@manuel/maps'

const container = document.getElementById('map')!
const dispose = renderUSMap({
  container,
  country: 'US',
  statesOff: ['AK', 'HI'],
  customData: [{ code: 'CA', count: 7, label: 'CA label' }]
})

container.addEventListener(EVENT_NAME, (e: any) => {
  console.log('State clicked', e.detail)
})


```

## Props

- `country`: 'US' for now (default: 'US')
- `statesOff`: array of postal codes (default: `[]`)
- `customData`: array `{ code, count, label?, inactive? }` (default: `[]`)
- `onStateClick`: click callback `(code, { name, count, label })`
- `className`, `tooltipClassName`: optional classes

## Styles

The package ships minimal styles (`.us-map-container`, `.us-state`, `.state-inactive`, `.state-default`, `.state-active`, `.us-map-tooltip`). You can override with your own classes.

## Events

- `EVENT_NAME = 'usmap:stateClick'`
- `detail = { code, name, count, label }`

## Development

```bash
npm i
npm run build
npm run test
```

## License

MIT


