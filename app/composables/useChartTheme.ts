export function useChartTheme() {
  const ink = '#12161c'
  const moss = '#3d5a45'
  const copper = '#b87333'
  const mist = '#d5d8dc'
  const muted = 'rgba(18, 22, 28, 0.45)'

  const baseTooltip = {
    backgroundColor: '#1c222b',
    borderWidth: 0,
    textStyle: { color: '#f3f1ec', fontFamily: 'Figtree, sans-serif', fontSize: 12 },
    padding: [10, 14],
  }

  const axisLabel = {
    color: muted,
    fontFamily: 'Figtree, sans-serif',
    fontSize: 11,
  }

  return { ink, moss, copper, mist, muted, baseTooltip, axisLabel }
}
