#!/bin/bash
# Cloudflare Pages. "deploy.sh build" writes public/index.html with the share card and icons added; "deploy.sh live" also deploys it.
# For your own copy: URL=https://your-site PROJECT=your-project deploy.sh live
set -e; cd "$(dirname "$0")"; URL=${URL:-https://fire-season.pages.dev} PROJECT=${PROJECT:-fire-season}
python3 - "$URL" <<'PY'
import re, sys
u = sys.argv[1]; s = open('../index.html').read(); d = re.search(r'<meta name="description" content="([^"]*)">', s).group(1)
head = f'''<title>Fire season</title>
<link rel="canonical" href="{u}/">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/icon.png">
<meta property="og:type" content="website"><meta property="og:title" content="Fire season"><meta property="og:description" content="{d}"><meta property="og:url" content="{u}/">
<meta property="og:image" content="{u}/preview.jpg?v=2"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="A white and orange fighter jet over a turquoise sea with limestone towers">
<meta name="twitter:card" content="summary_large_image">'''
assert s.count('<title>Fire season</title>') == 1
open('public/index.html', 'w').write(s.replace('<title>Fire season</title>', head)); print('built', len(s))
PY
if [ "$1" = live ]; then WRANGLER_HIDE_BANNER=true npx -y wrangler@4.176.2 pages deploy public --project-name "$PROJECT" --branch main; fi
