"""Validate local evidence and create a review kit, never sign or submit."""
from pathlib import Path as P
import argparse, csv, json, re, runpy
from hashlib import sha256
from zipfile import ZipFile

helpers=runpy.run_path('scripts/verify-publication.py')
pack,checksums=helpers['pack'],helpers['checksums']
dist,docs=P('dist'),P('docs/publishing')
qa,kit=dist/'qa',dist/'kit'
def digest(p):
    return sha256(p.read_bytes()).hexdigest()

def table(p,header,rows):
    with p.open('w',encoding='utf8',newline='') as f:
        writer=csv.writer(f,delimiter='\t',lineterminator='\n')
        writer.writerow(header.split())
        writer.writerows(rows)

def rights():
    rows=[]
    def add(p,kind,where,license='документы не предоставлены'):
        rows.append((str(p),kind,where,digest(p),license))
    for p in sorted(P('assets').iterdir()):
        add(p,'звук' if p.suffix=='.mp3' else 'изображение','игра и запись')
    for p in sorted(P('models').glob('*.glb')):
        add(p,'модель','исходная графика')
    for path,kind in [('platforms/android/res/drawable-nodpi/icon.png','иконка Android'),
                      ('src/index.html','эмблема и значки'),('scripts/media.mjs','иллюстрация и экспорт'),
                      ('src/sound.ts','звук и синтез'),('package-lock.json','состав библиотек')]:
        add(P(path),kind,'сверить с владельцем')
    for path in sorted(kit.glob('sources/art/*.svg')):
        add(path,'графика карточки','производный материал')
    for path in sorted(kit.rglob('*.png')):
        add(path,'материал карточки','производный материал')
    for path in sorted(qa.glob('gameplay-*.mp4')):add(path,'запись без звука','Яндекс')
    libs=json.loads(P('package-lock.json').read_text())['packages']
    for name,v in sorted(libs.items()):
        if not name or v.get('dev') and not name.endswith('vk-bridge'):continue
        folder=P(name)
        descriptor=folder/'package.json'
        if not descriptor.exists() and v.get('optional'):continue
        title=name.removeprefix('node_modules/')+' '+v['version']
        place=('VK и ОК' if 'vk-bridge' in name else 'клиент' if '@' in name else 'сервер XsenPlay')
        assert json.loads(descriptor.read_text())['version']==v['version']
        add(descriptor,title,place,v['license'])
        for path in sorted(folder.iterdir()):
            if path.name.lower() in ('license','license.md','notice.md','license.txt'):
                add(path,title,place,v['license'])
        if '@fontsource' in name:
            family=folder.name
            weight=700 if family=='alegreya' else 600
            for subset in ('latin','cyrillic'):
                add(folder/'files'/f'{family}-{subset}-{weight}-normal.woff2',title,place,v['license'])
    table(docs/'rights.tsv','path material use sha256 license_or_gap',rows)

def browser():
    ids="""ok-911 rustore-768 vk-630 vk-320 ok-320 vk-1200 vk-390-fail ok-390-fail vk-320-temporary ok-320-temporary
    yandex-1280 rustore-390 vk-911 ok-390 yandex-360 rustore-360 xsenplay-1440 sites-1152
    offline-844 yandex-320-fail yandex-320-timeout yandex-390-quota yandex-390-reject
    rustore-320-denied rustore-320-corrupt""".split()
    results=[]
    files={}
    for id in sorted(ids):
        data=qa/(id+'.json')
        r=json.loads(data.read_text())
        channel=id.split('-')[0]
        origin={'xsenplay':'xsenplay/public/app.js','sites':'server/index.js','offline':'offline.zip'}.get(channel,f'platforms/{channel}.zip')
        assert r['id']==id and not r.get('failure') and r['sha256']==digest(dist/origin),id
        assert all(not s['bad'] for s in r['sizes']),id
        files[data.name]=data
        if 'error' in r:
            suffixes=['retry']
            if id in ('vk-390-fail','ok-390-fail'):
                assert r['retried'] and r['inspectedMs']>=19990
                button=r['buttonBox']
                assert button['height']>=44 and button['x']>=8 and button['x']+button['width']<=382
            if id=='yandex-390-reject':
                assert r['recovered']
                suffixes.append('recovered')
        else:
            suffixes=['title','field','dialogue','quest','menu','options']
            assert r['sizes'] and r['worldMs']>=r['titleMs']
            if channel not in ('xsenplay','sites'):assert r['saved']==('temporary' not in id)
            if id=='offline-844':assert r['offlineReload']
            if id=='sites-1152':assert r['dpr']==1.25 and r['heap'][-1]['cycles']==20
            if id in ('yandex-390-quota','rustore-390'):
                assert r.get('back') or r.get('checkpointRetry')
                suffixes.extend(['320','568','768','844','390'])
                if 'quota' in id:suffixes.append('quota')
        for suffix in suffixes:
            name=f'{id}-{suffix}.png'
            files[name]=qa/name
            assert files[name].stat().st_size>1024
        results.append(dict(r,source=origin))
    cache=qa/'cache-check.json'
    c=json.loads(cache.read_text())
    assert c['sha256']==digest(dist/'offline.zip') and all(c[k] for k in (
        'secondTabBlocked','brokenUpdateRejected','oldTabIntact','newRevisionActive','deviceKeyIntact'))
    files[cache.name]=cache
    portal=qa/'portal-check.json'
    server=json.loads(portal.read_text())
    assert server['pool']=='simulated' and server['server']==digest(dist/'xsenplay/server.mjs')
    assert all(server[k] is True for k in ('guest36','quest37','failedTransferRolledBack','transfer','secondBusy','resume','expired'))
    files[portal.name]=portal
    (docs/'browser.json').write_text(json.dumps({'runs':results,'cache':c,'portal':server},ensure_ascii=False,indent=2)+'\n')
    for key in ['archives.json','SHA256SUMS','android/badging.txt','qa/gameplay.sha256','qa/gameplay-mobile.sha256']:
        files[key]=dist/key
    files['media.tsv']=kit/'qa/media.tsv'
    for p in (qa/'logs').glob('*.txt'):
        if p.name in {'tests.txt','build.txt','targeted.txt'}:files['logs/'+p.name]=p
    pack(dist/'proofs.zip',files)
    print(len(ids),'browser runs, cache upgrade and',len([n for n in files if n.endswith('.png')]),'screens')

def publishable_files():
    manifest={}
    for line in (dist/'SHA256SUMS').read_text().splitlines():
        h,name=line.split('  ')
        assert h==digest(dist/name)
        manifest[name]=dist/name
    assert len(manifest)==9
    table(docs/'packages.tsv','file bytes sha256',[(n,p.stat().st_size,digest(p)) for n,p in manifest.items()])
    return manifest

def assemble():
    def save(name,content):
        target=kit/name
        target.parent.mkdir(parents=True,exist_ok=True)
        target.write_bytes(content if isinstance(content,bytes) else content.encode())
    cards=(docs/'cards.md').read_text()
    sections=cards.split('\n## ')
    assert len(sections)==9
    def section(*indices):
        return sections[0]+''.join('\n## '+sections[i] for i in indices)
    assert len(sections[0].splitlines()[0][2:])<=29
    fields=sections[1].split('\n\n')
    assert len(fields[2])<=32 and len(fields[4])<=80
    assert all(100<=len(t)<=1000 for t in ['\n\n'.join(fields[6:8]),fields[9]])
    assert len(sections[5].split('**Комментарий проверяющему**\n\n')[1].split('\n\n')[0])<=180
    for name,indices in [('yandex/ru/card',(1,2)),('vk/card',(1,3)),('ok/card',(1,3,4)),
                         ('rustore/card',(1,5)),('rustore/faq',(6,)),('web/card',(7,)),('qa/review',(8,))]:
        save(name+'.md',section(*indices))
    for path,source in [('sources/rights.md','data.md'),('sources/rights.tsv','rights.tsv'),
                        ('copy/ru/facts.md','cards.md'),('qa/results.md','QA.md'),('qa/links.md','channels.md'),
                        ('qa/evidence/browser.json','browser.json'),('vk/launch.md','channels.md'),
                        ('ok/launch.md','channels.md'),('rustore/technical.md','data.md')]:
        save(path,(docs/source).read_bytes())
    save('web/deploy.md',P('PUBLISHING.md').read_bytes())
    save('yandex/build/game.zip',(dist/'platforms/yandex.zip').read_bytes())
    save('web/build/web.zip',(dist/'web.zip').read_bytes())
    with ZipFile(dist/'offline.zip') as z:
        for name in z.namelist():save('web/offline/'+name,z.read(name))
    for p in docs.glob('*'):
        if p.is_file():save('docs/publishing/'+p.name,p.read_bytes())
    save('README.md','''# Материалы для проверки

Комплект содержит рабочие документы и материалы разных каналов. Загружать целиком нельзя. Сверять поля с docs/publishing/cards.md и материалы с docs/publishing/materials.tsv. Ссылки на исходный код и историю документов читаются в репозитории. Не распространять до подтверждения прав и снятия блокировок. Подписанного приложения нет.
''')
    rows=list(csv.DictReader((docs/'materials.tsv').open(),delimiter='\t'))
    assert len(rows)==64
    for row in rows:
        if row['result']=='LOCAL':
            matches=[p for p in kit.glob(row['actual']) if p.is_file()]
            assert len(matches)>=int(row['min']),row
    # Include only produced files. Fail closed if a working folder contains other material.
    media=list(csv.DictReader((kit/'qa/media.tsv').open(),delimiter='\t'))
    for r in media:
        path=r['file']
        file=P(path) if path.startswith('dist/qa/') else kit/path
        assert digest(file)==r['sha256']
    allowed={row['file'] for row in media if not row['file'].startswith('dist/qa/')}
    allowed.update('''README.md sources/rights.md sources/rights.tsv qa/media.tsv qa/results.md qa/links.md
qa/evidence/browser.json qa/review.md sources/art/vale.svg sources/art/seal.svg copy/ru/facts.md
sources/gameplay/ru/gameplay-16x9.mp4 sources/gameplay/ru/gameplay-9x16.mp4 yandex/ru/gameplay-9x16.mp4 yandex/build/game.zip yandex/ru/card.md yandex/ru/gameplay-16x9.mp4
vk/card.md vk/launch.md ok/card.md ok/launch.md rustore/card.md rustore/technical.md rustore/faq.md
web/card.md web/deploy.md web/build/web.zip'''.split())
    with ZipFile(dist/'offline.zip') as z:allowed.update('web/offline/'+n for n in z.namelist())
    allowed.update('docs/publishing/'+n for n in ['QA.md','channels.md','data.md','cards.md','inventory.tsv','materials.tsv','browser.json','packages.tsv','rights.tsv'])
    paths={p.relative_to(kit).as_posix():p for p in kit.rglob('*') if p.is_file() and p!=kit/'SHA256SUMS'}
    assert set(paths)==allowed,set(paths)^allowed
    checksums(kit,paths.values())
    pack(dist/'kit.zip',{**paths,'SHA256SUMS':kit/'SHA256SUMS'})

if __name__=='__main__':
    if not __debug__:raise SystemExit('Run with Python assertions enabled')
    parser=argparse.ArgumentParser()
    parser.add_argument('--record',action='store_true',help='replace tracked evidence with results for the candidate')
    args=parser.parse_args()
    if args.record:
        rights()
        browser()
        publishable_files()
    else:
        helpers['checklist'](None)
        assemble()
        files={row['file']:dist/row['file'] for row in csv.DictReader((docs/'packages.tsv').open(),delimiter='\t')}
        for row in csv.DictReader((docs/'packages.tsv').open(),delimiter='\t'):
            assert digest(files[row['file']])==row['sha256']
        pack(dist/'copper-vale-packages.zip',{**files,'SHA256SUMS':dist/'SHA256SUMS','archives.json':dist/'archives.json','android/badging.txt':dist/'android/badging.txt'})
        print('Verified candidate packages and kit')
