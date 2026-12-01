const LABELS = { illustrative: 'Illustrative', computed: 'Computed' }

// Says where a demo's numbers come from: made by hand to show the idea,
// or actually computed by the code on this page.
export default function DataBadge({ kind = 'illustrative', children }) {
  return (
    <p className={`badge-line ${kind}`}>
      <span className="data-badge">{LABELS[kind]}</span>
      {children}
    </p>
  )
}
