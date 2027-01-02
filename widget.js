// Buffy status widget v6 for Scriptable (home screen)
// Live source: Lenovo watcher over Tailscale HTTPS (fresh every 2 seconds).
// Fallback: the GitHub status.json if the Lenovo cannot be reached.
// iOS decides when the widget actually refreshes; refreshAfterDate asks for 1 minute.
const LIVE_URL = "https://ki-21873eh2lenox270.tail440a63.ts.net:4796/status.json"
const FALLBACK_URL = "https://raw.githubusercontent.com/Lazriel28/buffy-status/main/status.json"
const TALK_URL = "https://raw.githack.com/Lazriel28/buffy-status/main/talk.html"
const REFRESH_MS = 60 * 1000

function dotFace(active, size) {
  const ctx = new DrawContext()
  ctx.size = new Size(size, size)
  ctx.opaque = false
  ctx.respectScreenScale = true
  const n = 11
  const step = size / (n + 1)
  const cx = (n - 1) / 2
  const cy = (n - 1) / 2
  const r = size * 0.038
  const dot = (gx, gy, col, rr) => {
    ctx.setFillColor(col)
    const x = step * (gx + 1)
    const y = step * (gy + 1)
    ctx.fillEllipse(new Rect(x - rr, y - rr, rr * 2, rr * 2))
  }
  const on = active ? new Color("#5ff2c2", 0.95) : new Color("#7a8699", 0.85)
  const bright = active ? new Color("#ffffff", 1) : new Color("#b8c6d8", 0.9)

  for (let gy = 0; gy < n; gy++) {
    for (let gx = 0; gx < n; gx++) {
      const dx = gx - cx
      const dy = gy - cy
      const d = Math.sqrt(dx * dx + dy * dy)
      if (d <= 5.1) dot(gx, gy, on, r)
    }
  }
  dot(3, 4, bright, r * 1.5)
  dot(7, 4, bright, r * 1.5)
  if (active) {
    dot(3, 7, bright, r * 1.2)
    dot(4, 8, bright, r * 1.2)
    dot(5, 8, bright, r * 1.2)
    dot(6, 8, bright, r * 1.2)
    dot(7, 7, bright, r * 1.2)
  } else {
    dot(4, 7, bright, r * 1.2)
    dot(5, 7, bright, r * 1.2)
    dot(6, 7, bright, r * 1.2)
  }
  return ctx.getImage()
}

// "2027-01-01 13:40 ET" becomes "updated 12 min ago" when it can be read,
// so an old file is easy to spot. If the text does not parse, it is shown as is.
function ageText(stamp) {
  if (!stamp) return ""
  const m = String(stamp).match(/^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})/)
  if (!m) return "updated " + stamp
  const when = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4]), Number(m[5]))
  const mins = Math.round((Date.now() - when.getTime()) / 60000)
  if (!isFinite(mins) || mins < 0) return "updated " + stamp
  if (mins < 1) return "updated just now"
  if (mins < 60) return "updated " + mins + (mins === 1 ? " min ago" : " mins ago")
  const hours = Math.round(mins / 60)
  if (hours < 24) return "updated " + hours + (hours === 1 ? " hour ago" : " hours ago")
  const days = Math.round(hours / 24)
  return "updated " + days + (days === 1 ? " day ago" : " days ago")
}

async function fetchStatus(url) {
  try {
    const req = new Request(url + "?t=" + Date.now())
    req.timeoutInterval = 6
    req.headers = { "Cache-Control": "no-cache", "Pragma": "no-cache" }
    return await req.loadJSON()
  } catch (e) {
    return null
  }
}

async function main() {
  // Try the fresh Lenovo source first, then the GitHub copy.
  let data = await fetchStatus(LIVE_URL)
  let live = !!(data && data.live)
  if (!data) data = await fetchStatus(FALLBACK_URL)

  const active = !!(data && data.working && data.working.length > 0)
  const w = new ListWidget()
  w.refreshAfterDate = new Date(Date.now() + REFRESH_MS)
  w.url = TALK_URL

  const g = new LinearGradient()
  g.colors = [new Color("#0b1020"), new Color("#141e33")]
  g.locations = [0, 1]
  w.backgroundGradient = g

  const row = w.addStack()
  row.layoutHorizontally()
  row.topAlignContent()

  const pic = row.addImage(dotFace(active, 64))
  pic.imageSize = new Size(48, 48)
  row.addSpacer(8)

  const col = row.addStack()
  col.layoutVertically()

  const head = col.addText(active ? "BUFFY · WORKING" : "BUFFY")
  head.font = Font.boldSystemFont(10)
  head.textColor = new Color(active ? "#5ff2c2" : "#7fd4ff")
  col.addSpacer(2)

  if (!data) {
    const err = col.addText("Cannot reach Buffy")
    err.font = Font.mediumSystemFont(13)
    err.textColor = new Color("#ffffff")
  } else if (!active) {
    const idle = col.addText("Nothing running")
    idle.font = Font.boldSystemFont(14)
    idle.textColor = new Color("#ffffff")
    const sub = col.addText(data.note || "")
    sub.font = Font.systemFont(10)
    sub.textColor = new Color("#9aa7b8")
  } else {
    for (let i = 0; i < Math.min(2, data.working.length); i++) {
      const job = data.working[i]
      const t = col.addText(job.title)
      t.font = Font.boldSystemFont(12)
      t.textColor = new Color("#ffffff")
      t.lineLimit = 1
      const d = col.addText(job.doing + (job.runningFor ? " · " + job.runningFor : ""))
      d.font = Font.systemFont(9)
      d.textColor = new Color("#b8c6d8")
      d.lineLimit = 1
      if (job.eta) {
        const e = col.addText(job.eta)
        e.font = Font.mediumSystemFont(10)
        e.textColor = new Color("#E0A03C")
        e.lineLimit = 1
      }
      col.addSpacer(2)
    }
  }

  if (data && data.audiobooks) {
    w.addSpacer(4)
    const ab = w.addText("AUDIOBOOKS")
    ab.font = Font.boldSystemFont(8)
    ab.textColor = new Color("#D94BFF")
    const abl = w.addText(data.audiobooks)
    abl.font = Font.systemFont(10)
    abl.textColor = new Color("#e6edf5")
    abl.lineLimit = 2
  }

  w.addSpacer()
  const foot = w.addText((data && data.updated ? ageText(data.updated) + (live ? " · live" : "") + " · " : "") + "tap to type to Buffy")
  foot.font = Font.systemFont(8)
  foot.textColor = new Color("#7a8699")

  if (config.runsInWidget) {
    Script.setWidget(w)
  } else {
    await w.presentMedium()
  }
  Script.complete()
}
await main()
