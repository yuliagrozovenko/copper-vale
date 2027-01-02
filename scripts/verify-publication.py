"""Offline release checks. Never call the release job or change its allowlist."""
from pathlib import Path as P
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
from hashlib import sha256
import csv, json, re, runpy, subprocess, os, argparse

dist=P("dist")
docs=P("docs/publishing")
audit=runpy.run_path(".github/xsenplay/stage.py")["audit"]
def digest(data):
    return sha256(data).hexdigest()

def pack(path, mapping):
    with ZipFile(path, "w") as z:
        for name,target in sorted(mapping.items()):
            assert target.is_file() and not target.is_symlink(),target
            z.writestr(ZipInfo(name,(2026,1,1,0,0,0)),target.read_bytes(),compress_type=ZIP_DEFLATED)
    with ZipFile(path) as z:
        assert not z.testzip() and set(z.namelist())==set(mapping)

def checksums(folder,paths):
    lines=[digest(p.read_bytes())+"  "+str(p.relative_to(folder))+"\n" for p in sorted(paths)]
    (folder/"SHA256SUMS").write_text("".join(lines))

def packages():
    versions={}
    assert {p.name for p in (dist/"platforms").glob("*.zip")}=={"vk.zip","ok.zip","rustore.zip","yandex.zip"}
    for channel in ("vk","ok","yandex","rustore","offline"):
        folder=dist/channel if channel=="offline" else dist/"platforms"/channel
        archive=folder.with_suffix(".zip")
        checksum=audit(archive, "vk" if channel=="ok" else channel)
        with ZipFile(archive) as z:
            names=set(z.namelist())
            assert not z.testzip()
            allowed={"index.html","platform.js","app.js","ui.css","licenses.txt","music03.mp3","fx03.mp3"}
            if channel=="offline": allowed.update(["offline.js","cache.js"])
            allowed.update(p.name for p in P("assets").glob("*.webp"))
            assert names==allowed,(channel,names^allowed)
            assert names=={p.name for p in folder.iterdir()}
            for name in names:
                assert re.fullmatch(r"[a-zA-Z0-9_-]+[.][a-z0-9]+",name)
                assert z.read(name)==(folder/name).read_bytes()
                if name.endswith((".webp",".mp3")):assert z.read(name)==(P("assets")/name).read_bytes()
            size=sum(i.file_size for i in z.infolist())
            assert size<=100_000_000 and len(names)<=1500
            html=z.read("index.html").decode()
            scripts=z.read("platform.js")+z.read("app.js")
            assert all(k not in scripts for k in (b"simulateProduct",b"simulateRefund",b"xsenplay.ru",b"COPPER_PG_TEST"))
            assert all(k not in html for k in ("ТЕСТ РЕКЛАМНОЙ","Меню не останавливает","Сетевая ролевая"))
            assert re.findall(r'(?:src|href)="(/[^"]*)"',html)==(['/sdk.js'] if channel=='yandex' else [])
            assert b'url(/' not in z.read('ui.css')
            assert (b"VKWebAppInit" in scripts)==(channel in ("vk","ok"))
            assert (b"YaGames" in scripts)==(channel=="yandex")
            if channel=="yandex":assert b"LoadingAPI" in scripts and b"GameplayAPI" in scripts
            assert 'src="./platform.js"' in html and 'src="./app.js"' in html
            license_text=z.read("licenses.txt")
            assert b"Apache License" in license_text and b"SIL OPEN FONT LICENSE" in license_text.upper()
            assert (b"V Kontakte, LLC" in license_text)==(channel in ("vk","ok"))
            assert "<title>Долина медных вод</title>" in html
            assert len(names)==len({n.lower() for n in names})
            versions[channel]=dict(sha256=checksum,files=len(names),raw=size,zip=archive.stat().st_size)
            if channel=="offline":assert size<=20_000_000
    apk=dist/"android/copper-unsigned.apk"
    if apk.exists():
        with ZipFile(apk) as pkg,ZipFile(dist/"platforms/rustore.zip") as web:
            names=pkg.namelist()
            assert len(names)==len(set(names)) and not pkg.testzip()
            assert not any(n.startswith(("META-INF/","lib/")) for n in names)
            assert {"classes.dex","AndroidManifest.xml","resources.arsc"}<=set(names)
            assert {n[7:] for n in names if n.startswith("assets/")}==set(web.namelist())
            for n in web.namelist():assert web.read(n)==pkg.read("assets/"+n)
        assert apk.stat().st_size<=5_000_000_000
        sdk=os.getenv("ANDROID_HOME") or os.getenv("ANDROID_SDK_ROOT")
        if sdk:
            tools=P(sdk)/"build-tools/36.0.0"
            subprocess.run([tools/"zipalign","-c","4",apk],check=True)
            info=subprocess.check_output([tools/"aapt2","dump","badging",apk],text=True)
            assert all(t in info for t in ("minSdkVersion:'26'","targetSdkVersion:'36'","ru.xsenplay.coppervale","versionCode='39008'","versionName='3.9.7'","uses-gl-es: '0x30000'"))
            assert "uses-permission:" not in info
            (dist/"android/badging.txt").write_text(info)
        versions["unsigned"]=dict(sha256=digest(apk.read_bytes()),bytes=apk.stat().st_size,android_tools=bool(sdk))
    xp=dist/"xsenplay"
    for script in (xp/"public/app.js",xp/"server.mjs",dist/"server/index.js"):
        js=script.read_bytes()
        assert all(token not in js for token in (b"simulateProduct",b"simulateRefund",b"VKWebAppInit",b"YaGames",b"COPPER_PG_TEST")),script
    manifest={n:h for h,n in (line.split("  ") for line in (xp/"SHA256SUMS").read_text().splitlines())}
    assert set(manifest)=={p.relative_to(xp).as_posix() for p in xp.rglob("*") if p.is_file() and p.name!="SHA256SUMS"}
    for name,h in manifest.items():assert digest((xp/name).read_bytes())==h
    assert (xp/"schema.sql").read_bytes()==P("xsenplay/schema.sql").read_bytes()
    assert "xsenplay.ru/xp-api/" in (xp/"public/app.js").read_text()
    pack(dist/"xsenplay.zip",{**{n:xp/n for n in [*manifest,"SHA256SUMS"]},**{n:P(n) for n in ("package.json","package-lock.json")}})
    pack(dist/"web.zip",{n[7:]:xp/n for n in manifest if n.startswith("public/")})
    audit(dist/"web.zip","web")
    pack(dist/"sites.zip",{p.relative_to(dist).as_posix():p for folder in ("server","drizzle",".openai") for p in (dist/folder).rglob("*") if p.is_file()})
    paths=list((dist/"platforms").glob("*.zip"))+[dist/n for n in ("offline.zip","xsenplay.zip","sites.zip","web.zip")]
    if apk.exists():paths.append(apk)
    checksums(dist,paths)
    print(json.dumps(versions,indent=2))
    (dist/"archives.json").write_text(json.dumps(versions,indent=2)+"\n")

def checklist(master):
    rows=list(csv.DictReader((docs/"inventory.tsv").open(),delimiter="\t"))
    ids=[r["id"] for r in rows]
    assert len(rows)==len(set(ids))==239
    for r in rows:
        assert all(s and s.strip() and s!="-" for s in r.values()),r
        assert r["result"] in {"LOCAL","EXTERNAL","PARTIAL","BLOCKED","N/A"}
        assert (r["result"]=="N/A")==r["applies"].startswith("нет")
        path=r["evidence"].split(" ")[0]
        assert P(path).is_file() and not P(path).is_absolute() and ".." not in P(path).parts,path
        assert r["applies"] in {"да","резерв"} or re.fullmatch(r"нет \(.+\)",r["applies"])
    if master:
        assert digest(master.read_bytes())=="f1b2708e9102caa71a6b3e0cf1d15f80b0e88701ac18ab163ec35f55536ed038"
        requirements=json.loads(master.read_text())["requirements"]
        assert all(r["sources"]==(",".join(q["source_ids"]) or "Editor") for r,q in zip(rows,requirements))
        assert [(r["id"],r["title"],r["priority"]) for r in rows]==[(q["id"],q["title"],q["priority"]) for q in requirements]
    print("239 unique IDs", {s:sum(r["result"]==s for r in rows) for s in sorted(set(r["result"] for r in rows))})

if __name__=="__main__":
    if not __debug__:raise SystemExit("Run with Python assertions enabled")
    parser=argparse.ArgumentParser()
    parser.add_argument("--master",type=P)
    parser.add_argument("--only",choices=["packages","checklist"])
    args=parser.parse_args()
    if args.only!="checklist":packages()
    if args.only!="packages":checklist(args.master)
