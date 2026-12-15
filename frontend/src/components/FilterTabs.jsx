const TABS = [
  { value: 'all', label: '全件' },
  { value: 'active', label: '未完了のみ' },
  { value: 'completed', label: '完了のみ' },
]

const BASE =
  'inline-flex items-center gap-gutter-sm px-gutter-md py-1.5 rounded-sm border transition-colors cursor-pointer'
const SELECTED =
  'bg-light-surface-container-lowest text-light-primary border-light-outline-variant'
const NOT_SELECTED =
  'text-light-on-surface-variant border-transparent hover:text-light-on-surface hover:bg-light-surface-container-low'

export default function FilterTabs({ filter, counts, onChange }) {
  return (
    <div
      role="tablist"
      aria-label="TODOの絞り込み"
      className="inline-flex items-center gap-gutter-xs p-gutter-xs bg-light-surface-container rounded-sm border border-light-outline-variant"
    >
      {TABS.map((tab) => {
        const selected = filter === tab.value
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(tab.value)}
            className={`${BASE} ${selected ? SELECTED : NOT_SELECTED}`}
          >
            <span className="font-label text-label-lg">{tab.label}</span>
            <span className="px-1.5 py-0.5 rounded-sm bg-light-surface-container-high text-light-on-surface-variant font-mono text-mono-sm tabular-nums">
              {counts[tab.value]}
            </span>
          </button>
        )
      })}
    </div>
  )
}
