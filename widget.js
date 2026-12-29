// Buffy status widget v3 for Scriptable (home screen)
const STATUS_URL = "https://raw.githubusercontent.com/Lazriel28/buffy-status/main/status.json"

function dotBrain(active, size) {
  const ctx = new DrawContext()
  ctx.size = new Size(size, size)
  ctx.opaque = false
  ctx.respectScreenScale = true
  const pts = [
    [0.50,0.10],[0.36,0.14],[0.64,0.14],[0.24,0.26],[0.76,0.26],
    [0.18,0.42],[0.82,0.42],[0.20,0.58],[0.80,0.58],[0.28,0.72],
    [0.72,0.72],[0.38,0.84],[0.62,0.84],[0.50,0.30],[0.50,0.50],
    [0.38,0.50],[0.62,0.50],[0.50,0.70],[0.44,0.24],[0.56,0.24]
  ]
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i]
    const r = active ? size * 0.085 : size * 0.06
    ctx.setFillColor(new Color(active ? "#5ff2c2" : "#7a8699", 0.95))
    ctx.fillEllipse(new Rect(p[0] * size - r / 2, p[1] * size - r / 2, r, r))
  }
  const cr = size * (active ? 0.30 : 0.22)
  ctx.setFillColor(new Color(active ? "#0A9BFF" : "#3a4a66", 0.35))
  ctx.fillEllipse(new Rect(size / 2 - cr / 2, size / 2 - cr / 2, cr, cr))
  ctx.setFillColor(new Color("#ffffff", active ? 0.95 : 0.5))
  const sr = size * 0.08
  ctx.fillEllipse(new Rect(size / 2 - sr / 2, size / 2 - sr / 2, sr, sr))
  return ctx.getImage()
}

async function main() {
  let data = null
  try {
    const req = new Request(STATUS_URL + "?t=" + Date.now())
    req.timeoutInterval = 10
    data = await req.loadJSON()
  } catch (e) { data = null }

  const active = !!(data && data.working && data.working.length > 0)
  const w = new ListWidget()
  w.refreshAfterDate = new Date(Date.now() + 10 * 60 * 1000)
  w.url = "https://freebuff.com/"

  const g = new LinearGradient()
  g.colors = [new Color("#0b1020"), new Color("#141e33")]
  g.locations = [0, 1]
  w.backgroundGradient = g

  const row = w.addStack()
  row.layoutHorizontally()
  row.topAlignContent()

  const pic = row.addImage(dotBrain(active, 64))
  pic.imageSize = new Size(46, 46)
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
  const foot = w.addText((data && data.updated ? "updated " + data.updated + " · " : "") + "tap to message Buffy")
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
