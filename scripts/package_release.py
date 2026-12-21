"""Package only reviewed static output; never source or household data."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import json
import re

root = Path(__file__).resolve().parent.parent
output = (root / 'out').resolve()
files = sorted(p for p in output.rglob('*') if p.is_file())
if not files or len(files) > 1000:
    raise SystemExit('Dashboard upload requires 1–1000 static files.')
for file in files:
    if not file.resolve().is_relative_to(output) or file.is_symlink():
        raise SystemExit('Unexpected linked file outside static output.')
    if file.stat().st_size > 25 * 1024 * 1024:
        raise SystemExit('Asset exceeds Cloudflare Pages 25 MiB limit: ' + file.name)
    if any(part in {'node_modules', '.git', 'src', 'tests', 'backups', 'pilot-private'} or part.startswith('.env') for part in file.relative_to(output).parts):
        raise SystemExit('Unexpected private/source path in deployment output.')
for required in ['index.html', 'sw.js', '_headers', 'manifest.webmanifest', 'privacy.html']:
    if not (output / required).is_file():
        raise SystemExit('Missing release file: ' + required)
headers = (output / '_headers').read_text(encoding='utf-8')
script = re.search(r"script-src[^;]+", headers)
if not script or "'unsafe-inline'" in script.group(0):
    raise SystemExit('Release requires the reviewed script policy.')
destination = root / 'artifacts'
destination.mkdir(exist_ok=True)
version = json.loads((root / 'package.json').read_text())['version']
archive = destination / f'gridsense-pages-v{version}.zip'
with ZipFile(archive, 'w', ZIP_DEFLATED) as bundle:
    for file in files:
        bundle.write(file, file.relative_to(output).as_posix())
report = {'version': version, 'files': len(files), 'largest_asset_bytes': max(p.stat().st_size for p in files), 'uncompressed_bytes': sum(p.stat().st_size for p in files), 'archive_bytes': archive.stat().st_size, 'archive': archive.name, 'deployment_status': 'not published'}
(destination / 'release-manifest.json').write_text(json.dumps(report, indent=2) + '\n', encoding='utf-8')
print(json.dumps(report, indent=2))
