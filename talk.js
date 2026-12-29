// Talk to Buffy: shows a text box, sends the message to Buffy
const TOPIC = "https://ntfy.sh/buffy-msg-7f3a91c2"

if (config.runsInWidget) {
  // iOS does not allow alerts inside a widget: open the Scriptable app instead
  Safari.open("scriptable:///run?scriptName=Talk")
} else {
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
      let sent = false
      try { await r.load(); sent = r.response.statusCode === 200 } catch (e) { sent = false }
      let done = new Alert()
      done.title = sent ? "Sent to Buffy" : "Could not send"
      done.message = sent ? t : "Check your internet and try again."
      done.addAction("OK")
      await done.presentAlert()
    }
  }
}
Script.complete()
