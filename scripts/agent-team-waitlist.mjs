// List and decrypt Agent Team waitlist signups.
// Usage: BLOB_READ_WRITE_TOKEN=... AGENT_TEAM_WAITLIST_KEY=... node scripts/agent-team-waitlist.mjs
import { createDecipheriv } from "node:crypto"
import { list } from "@vercel/blob"

const key = Buffer.from(process.env.AGENT_TEAM_WAITLIST_KEY ?? "", "base64")
if (key.length !== 32) throw new Error("Set AGENT_TEAM_WAITLIST_KEY (base64, 32 bytes)")

let cursor
do {
  const page = await list({ prefix: "agent-team-waitlist/", cursor })
  for (const blob of page.blobs) {
    const box = await (await fetch(blob.url)).json()
    const decipher = createDecipheriv("aes-256-gcm", key, Buffer.from(box.iv, "base64"))
    decipher.setAuthTag(Buffer.from(box.tag, "base64"))
    const text = Buffer.concat([decipher.update(Buffer.from(box.data, "base64")), decipher.final()]).toString("utf8")
    console.log(text)
  }
  cursor = page.hasMore ? page.cursor : undefined
} while (cursor)
