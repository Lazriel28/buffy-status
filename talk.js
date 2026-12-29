// Talk to Buffy: tap OK to send me a message
const TOPIC = "https://ntfy.sh/buffy-msg-7f3a91c2"

let a = new Alert()
a.title = "Talk to Buffy"
a.addTextField("Type a message...", "")
a.addAction("Send")
a.addCancelAction("Cancel")
let i = await a.presentAlert()
if (i !== -1) {
  let t = a.textFieldValue(0).trim()
  if (t.length > 0) {
    let r = new Request(TOPIC)
    r.method = "POST"
    r.body = "From Andrew: " + t
    await r.load()
    let done = new Alert()
    done.title = "Sent to Buffy"
    done.message = t
    done.addAction("OK")
    await done.presentAlert()
    await r.load()
    let d = new Alert()
    d.title = "Sent to Buffy"
    d.message = t
    d.addAction("OK")
  }
}
