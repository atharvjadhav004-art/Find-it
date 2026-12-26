const widget = new ListWidget()
widget.backgroundColor = new Color("#101820")
widget.setPadding(16, 16, 16, 16)

const row = widget.addStack()
row.layoutHorizontally()
row.centerAlignContent()

const icon = row.addText("★")
icon.font = Font.boldSystemFont(18)
icon.textColor = new Color("#f2aa4c")

row.addSpacer(8)

const title = row.addText("Scriptable")
title.font = Font.boldSystemFont(18)
title.textColor = Color.white()

widget.addSpacer(10)

const detail = widget.addText("Widget preview.")
detail.font = Font.systemFont(13)
detail.textColor = new Color("#d6d6d6")

widget.addSpacer()

const footer = widget.addText(new Date().toLocaleTimeString())
footer.font = Font.mediumSystemFont(12)
footer.textColor = new Color("#f2aa4c")

Script.setWidget(widget)
Script.complete()
