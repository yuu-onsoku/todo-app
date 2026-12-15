const pad = (n) => String(n).padStart(2, '0')

// 今日の日付を "2026-12-07" の形で返す（予定日との比較用）
export function todayString() {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

// "2026-12-07" → "2026/12/07"
export function formatDate(dateString) {
  return dateString.replaceAll('-', '/')
}

// サーバーのUTC日時 → ブラウザの時刻（日本時間）で "2026/12/07 15:30"
export function formatDateTime(isoString) {
  const d = new Date(isoString)
  return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}
