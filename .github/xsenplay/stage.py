"""Make a data-only candidate. This job has no deployment or signing credentials."""
import argparse
import hashlib
import io
import json
import os
from pathlib import Path, PurePosixPath
import re
import stat
import subprocess
import zipfile

CONFIG = json.loads((Path(__file__).parent/'release.json').read_text('utf8'))
LIMIT = 100 * 1024 * 1024
ALLOWED = frozenset('.html .css .js .mjs .png .svg .webp .jpg .jpeg .avif .ico .woff .woff2 .otf .ttf .txt .mp3 .ogg .wav .json .webmanifest .wasm .bin .glb'.split())

def check(ok, reason):
    if not ok:
        raise ValueError(reason)

def version():
    v = CONFIG.get('version') or json.loads(Path('package.json').read_text('utf8'))['version']
    check(re.fullmatch(r'(?:0|[1-9][0-9]{0,5})(?:\.(?:0|[1-9][0-9]{0,5})){2}', v), 'Invalid version')
    return v

def git(*args):
    return subprocess.check_output(['git', *args], text=True).strip()

def source(event):
    sha = git('rev-parse', 'HEAD')
    check(os.environ['GITHUB_REPOSITORY'] == CONFIG['repo'], 'Repository mismatch')
    check(sha == os.environ['GITHUB_SHA'] and re.fullmatch('[0-9a-f]{40}', sha), 'Checkout mismatch')
    tag = None
    publishing = event == 'release' or (event == 'workflow_dispatch' and os.environ.get('XSP_MODE') == 'publish')
    compatible = False
    # The web-only release keeps the deployed wire 37 server. A full
    # rehearsal must reject unreviewed server changes just like a publication.
    strict = publishing or event == 'workflow_dispatch'
    if strict or (event == 'push' and os.environ.get('GITHUB_REF') == 'refs/heads/main'):
        # Runtime modules, PostgreSQL adapter and dashboard view reviewed for wire 37.
        # Check Git objects, independent of checkout line endings.
        approved = {
            'abbey.mjs': '1e176d4f1c091118bd8802c144964f7f13be124e',
            'amber.mjs': '6a0fb327bc664768d73b82a8358b4518c9999ad0',
            'aurora.mjs': '6bbb091e49d7edd3870a03f8e1b87403eeb58acf',
            'battle.mjs': '6e76949aed67e8a2952536791ad2f36f4eea53b0',
            'crimson.mjs': '122fe2f41b2814bdc1eac58181808ca2aeea856f',
            'crucible.mjs': '87a2425392946f7a9fa02b42c57befc700ec164a',
            'dawn.mjs': 'ba74f7c13420bfe7afa9b4bf3e1f3fc0998f73c8',
            'dream.mjs': '2178bc7c8c2c7938ec218fa444af5fa96176315e',
            'fjord.mjs': 'e27a90f36ec642fc958acaaf2d1fb678d51389b7',
            'frontier.mjs': '62cf5cb39db6341ee4cb292fb34561105ab8e9cf',
            'garden.mjs': '7afa573b9d722066f58e527e17a89a99d199db3b',
            'hanami.mjs': '0bb6b207cb499c35c7917bddaa12d04187170598',
            'iris.mjs': '77c74bcc2312e6290f993b5ecdf49038fabc7d59',
            'localdb.mjs': '95e3f322fd1c15c23c036db317a66b03345ad38f',
            'lotus.mjs': 'f0ebde21ac4443a59ee8d87caa38f47948560779',
            'mist.mjs': '1f41ea1b8a53292a024cefcfc6671f888d1c5e18',
            'moon.mjs': '0607b367ccd0c907581c582489cc6bdede9a5640',
            'phoenix.mjs': 'd5a54229dd59a4c93fba2f66548b69b452d51b3d',
            'raven.mjs': 'd922b466d28b8e86c615df1be833ff1c1b7674e7',
            'reef.mjs': '7e6f30bf63af78067888d5d93afa94d46ab49128',
            'selene.mjs': 'b74674c6eaca98d00f0ffd93c3206e4a85512687',
            'server.mjs': '3061cd9a3e88c6d83b3403e5bc7a6553f794e69a',
            'shared': '9f366f2bd7696c16ec10970b7c61b979ca80a379',
            'sky.mjs': '82d8e7229e57dc6069d7d6eb22172b2e9b0bbcd1',
            'social.mjs': 'a52c5b8e822a963727eeba0b0bfbdd86b60a8fe0',
            'solara.mjs': '789f3490eeb5ee120150746cf5e42c42f5ade489',
            'stormport.mjs': '3831ad79ffa61fc4174101f12435973b4de4f467',
            'tide.mjs': '39be440a7427c4f4b38189b30f5410680d3db765',
            'vesper.mjs': '57bf6ef102eef174d52e0ad5bcde4c1ac72d5576',
            'wyvern.mjs': 'b25ab5e13fe2fa2692126080c2f519a540f9b019',
            'xsenplay/database.mjs': 'd15b610165224fb28816783702ec5226c98e9966',
            'xsenplay/schema.sql': '3bdbd2b33028a853acb79ce8ea5d3165e84024dd',
            'xsenplay/server.mjs': 'f240a9ff3b6cf872bd29ab115bb38c0fa2b994f1',
            'zephyr.mjs': 'ea40acfdf41d6209b561ec09bc265cba5e7c6075',
        }
        for part, expected in approved.items():
            try:
                actual = git('rev-parse', '--verify', '--quiet', 'HEAD:' + part)
            except subprocess.CalledProcessError:
                actual = None
            if actual != expected:
                check(not strict, 'Server contract changed, review before deployment: ' + part)
                break
        else:
            compatible = True
    if os.environ['GITHUB_REF_TYPE'] == 'tag':
        tag = os.environ['GITHUB_REF_NAME']
        check(event == 'release' or (event == 'push' and os.environ.get('NEW_TAG') == 'true'), 'Expected a new push tag')
        check(tag == 'xsenplay-v' + version(), 'Package and tag versions differ')
        check(CONFIG['base'] == 'main', 'Integrate release sources into main first')
        check(git('rev-parse', 'refs/remotes/origin/main') == sha, 'Only current main can be tagged')
        check(git('rev-parse', 'refs/tags/' + tag + '^{commit}') == sha, 'Tag mismatch')
    return dict(schema=1, repository=CONFIG['repo'], game=CONFIG['game'], commit=sha,
                version=version(), tag=tag, event=event, run=os.environ['GITHUB_RUN_ID'],
                attempt=os.environ['GITHUB_RUN_ATTEMPT'], production=False, server_compatible=compatible)

def validate(name):
    parts = name.split('/')
    check(len(name)<=220 and len(parts)<=9 and all(
        re.fullmatch(r'[a-zA-Z0-9_-][a-zA-Z0-9._-]*', part) for part in parts),
        'Invalid entry name')
    check(PurePosixPath(name).suffix.lower() in ALLOWED, 'Unexpected file format')
    check(not any(p.lower() in {'node_modules','backups','server','database'} for p in parts), 'Unexpected folder')

def package(path, dest):
    check(not path.is_symlink() and path.exists(), 'Missing output ' + str(path))
    if path.is_dir():
        size = 0
        with zipfile.ZipFile(dest,'x') as out:
            for item in sorted(path.rglob('*')):
                check(not item.is_symlink(), 'Symbolic link in build')
                if item.is_dir():
                    continue
                name = item.relative_to(path).as_posix()
                validate(name)
                size += item.stat().st_size
                check(item.is_file() and size <= LIMIT, 'Oversized output')
                out.writestr(zipfile.ZipInfo(name, (2026,1,1,0,0,0)), item.read_bytes(),
                             compress_type=zipfile.ZIP_DEFLATED)
    else:
        check(path.is_file() and path.stat().st_size <= LIMIT, 'Oversized archive')
        dest.write_bytes(path.read_bytes())

def audit(path, channel):
    with zipfile.ZipFile(path) as z:
        rows = z.infolist()
        check(1 <= len(rows) <= 2500 and sum(x.file_size for x in rows) <= LIMIT, 'Invalid size')
        check(len(set(x.filename.casefold() for x in rows)) == len(rows), 'Duplicate entry')
        check('index.html' in z.namelist() and z.getinfo('index.html').file_size, 'Missing root index.html')
        tags = set()
        for info in rows:
            validate(info.filename)
            check(info.orig_filename == info.filename and stat.S_IFMT(info.external_attr >> 16) in (0,stat.S_IFREG), 'Invalid entry type')
            data = z.read(info)
            if info.filename.endswith(('.html','.js','.mjs')):
                for marker in (b'YaGames', b'/sdk.js', b'VKWebAppInit'):
                    if marker in data:
                        tags.add(marker)
        if channel == 'yandex':
            check({b'YaGames',b'/sdk.js'} <= tags, 'Yandex Games SDK missing')
        if channel == 'vk':
            check(b'VKWebAppInit' in tags, 'VK Bridge missing')
    return hashlib.sha256(path.read_bytes()).hexdigest()

def contents(archives):
    """Digest channel, relative path and bytes. ZIP timestamps and compression do not count."""
    if set(archives) not in ({'web.zip'}, {'web.zip', 'site.zip'}):
        raise ValueError('Missing web channel')
    rows = []
    for channel, raw in sorted(archives.items()):
        with zipfile.ZipFile(io.BytesIO(raw)) as z:
            entries = [i for i in z.infolist() if not i.is_dir()]
            names = {i.filename.casefold() for i in entries}
            if not (0 < len(entries) == len(names) <= 2500 and 'index.html' in names
                    and sum(i.file_size for i in entries) <= 100 * 1024**2):
                raise ValueError('Invalid game archive')
            for item in sorted(entries, key=lambda i: i.filename):
                digest = hashlib.sha256(z.read(item)).hexdigest()
                rows.append([channel, item.filename, digest])
    return hashlib.sha256(json.dumps(rows, separators=(',', ':')).encode()).hexdigest()


def collect(out, meta):
    out.mkdir(parents=True,exist_ok=False)
    files = {}
    for channel, path in CONFIG['inputs'].items():
        check(channel in ('site','web','yandex','vk','android'), 'Unexpected channel')
        src = Path(path.replace('{version}',meta['version']))
        check(not src.is_absolute() and '..' not in src.parts and src.resolve().is_relative_to(Path.cwd()), 'Invalid source')
        dest = out/(channel+'.zip')
        package(src, dest)
        files[dest.name] = audit(dest, channel)
        if src.parent == Path('release'):
            hashes = dict(line.split('  ',1)[::-1] for line in Path('release/SHA256SUMS.txt').read_text().splitlines())
            check(hashes[src.name] == files[dest.name], 'Native checksum mismatch')
    check('web.zip' in files, 'Missing web input')
    digest = contents({k:(out/k).read_bytes() for k in ('web.zip','site.zip') if k in files})
    if os.environ.get('GITHUB_OUTPUT'):
        with open(os.environ['GITHUB_OUTPUT'],'a') as f:
            print('digest='+digest,file=f)
            print('source='+meta['version'],file=f)
    manifest = dict(meta, web_digest=digest, files=files, sources=CONFIG['inputs'], pending=CONFIG['pending'])
    (out/'candidate.json').write_text(json.dumps(manifest, indent=2,ensure_ascii=False)+'\n','utf8')
    print(json.dumps(manifest, ensure_ascii=False))

if __name__ == '__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('action',choices=['check','collect'])
    parser.add_argument('--out',type=Path)
    args=parser.parse_args()
    info=source(os.environ['GITHUB_EVENT_NAME'])
    if args.action == 'collect':
        collect(args.out, info)
    else:
        print(info)
