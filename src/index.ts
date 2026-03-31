export default {
  async fetch(request: Request<unknown, IncomingRequestCfProperties>): Promise<Response> {
    const cf = request.cf;

    const info = {
      ip: request.headers.get("CF-Connecting-IP") ?? "unknown",
      country: countryName((cf?.country as string) ?? "unknown"),
      city: (cf?.city as string) ?? "unknown",
      region: (cf?.region as string) ?? "unknown",
      asn: cf?.asn ? String(cf.asn) : "unknown",
      timezone: (cf?.timezone as string) ?? "unknown",
    };

    const accept = request.headers.get("Accept") ?? "";
    if (accept.includes("text/html")) {
      return new Response(html(info), {
        headers: { "Content-Type": "text/html;charset=UTF-8" },
      });
    }

    return Response.json(info);
  },
};

interface IpInfo {
  ip: string;
  country: string;
  city: string;
  region: string;
  asn: string;
  timezone: string;
}

function html(info: IpInfo): string {
  const rows = Object.entries(info)
    .map(
      ([key, value]) =>
        `<tr><td class="key">${key}</td><td class="val">${esc(value)}</td></tr>`
    )
    .join("\n");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(info.ip)} — ipinfo</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    background: #0a0e14;
    color: #c5cdd9;
    font-family: "SF Mono", "Cascadia Code", "Fira Code", Menlo, Consolas, monospace;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 100vh;
    padding: 1rem;
  }
  .card {
    background: #12171f;
    border: 1px solid #1e2530;
    border-radius: 8px;
    padding: 2rem 2.5rem;
    max-width: 420px;
    width: 100%;
  }
  h1 {
    color: #73d0ff;
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.15em;
    margin-bottom: 1.5rem;
  }
  table { width: 100%; border-collapse: collapse; }
  tr + tr td { padding-top: 0.6rem; }
  .key {
    color: #5c6773;
    text-align: left;
    padding-right: 1.5rem;
    white-space: nowrap;
  }
  .val {
    color: #c2d94c;
    text-align: left;
    word-break: break-all;
  }
</style>
</head>
<body>
  <div class="card">
    <h1>Your IP Info</h1>
    <table>${rows}</table>
  </div>
</body>
</html>`;
}

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });

function countryName(code: string): string {
  try {
    return regionNames.of(code) ?? code;
  } catch {
    return code;
  }
}

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
