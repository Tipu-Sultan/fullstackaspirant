import type { Contact } from '../helpers/contact'

function escapeHtml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#39;')
}

export function contactHtml(input: Contact) {
  const name = escapeHtml(input.name)
  const email = escapeHtml(input.email)
  const message = escapeHtml(input.message).replace(/\r?\n/g, '<br>')
  const reply = 'mailto:' + encodeURIComponent(input.email).replace('%40', '@')
  return `<!doctype html><html lang="en"><body style="margin:0;background:#faf9f3">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr>
      <td align="center" style="padding:24px 12px">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0"
          style="max-width:560px;background:white;color:#171927;font:16px/1.6 Arial,sans-serif;border:1px solid #deddd6;border-radius:16px">
          <tr><td style="padding:20px 24px;background:#171927;color:white;border-radius:15px 15px 0 0;font-size:22px">
            <strong>FullStack</strong> <em style="font-family:Georgia,serif;color:#cafa65">Aspirant</em>
          </td></tr>
          <tr><td style="padding:24px;overflow-wrap:anywhere;word-break:break-word">
            <div style="font-size:12px;letter-spacing:1px;color:#6349a0;font-weight:bold">WEBSITE ENQUIRY</div>
            <h1 style="font-size:23px;line-height:1.3;margin:8px 0 16px">Message from ${name}</h1>
            <strong>Email</strong> <a href="${reply}" style="color:#50398b">${email}</a><br>
            ${input.phone ? '<strong>Phone</strong> ' + escapeHtml(input.phone) + '<br>' : ''}
            <div style="padding:18px;background:#f4f0ff;border-left:4px solid #a492ed;margin:22px 0">${message}</div>
            <a href="${reply}" style="display:inline-block;background:#cafa65;color:#171927;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:bold">Reply by email</a>
          </td></tr>
        </table>
      </td>
    </tr></table></body></html>`
}
