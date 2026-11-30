export function LoadingState({ label }: { label: string }) {
  return <div className="loading-state">
    <p role="status">{label}</p>
    <div className="loading-placeholder" aria-hidden="true" />
  </div>
}
