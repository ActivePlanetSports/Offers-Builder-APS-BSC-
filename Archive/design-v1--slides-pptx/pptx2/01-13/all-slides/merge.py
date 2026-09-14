"""
merge.py — собирает все слайды в один PPTX.
Перезаписывает существующий файл напрямую (без удаления).
"""
import os, shutil, zipfile, re, tempfile
from lxml import etree

SLIDES_DIR = "/sessions/adoring-exciting-lovelace/mnt/design/pptx2/01-13"
OUT_DIR    = "/sessions/adoring-exciting-lovelace/mnt/design/pptx2/01-13/all-slides"
OUT_FILE   = os.path.join(OUT_DIR, "activeplanet-offer-all.pptx")

FILES = [
    "slide-01-football.pptx", "slide-01-athletics.pptx", "slide-01-swimming.pptx",
    "slide-02.pptx", "slide-02-triple-room.pptx", "slide-02-4prices.pptx", "slide-02-5prices.pptx",
    "slide-03.pptx", "slide-04.pptx",
    "slide-05.pptx", "slide-06.pptx", "slide-07.pptx",
    "slide-08.pptx", "slide-09.pptx",
    "slide-10.pptx", "slide-10-athletics.pptx", "slide-10-swimming.pptx",
    "slide-11-football.pptx", "slide-11-athletics.pptx", "slide-11-swimming.pptx",
    "slide-12.pptx",
    "slide-13-diana.pptx", "slide-13-oleg.pptx", "slide-13-violetta.pptx",
    "slide-00-template.pptx",
    "slide-flags.pptx",
]

prs_ns  = "http://schemas.openxmlformats.org/presentationml/2006/main"
r_ns    = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
pkg_ns  = "http://schemas.openxmlformats.org/package/2006/relationships"
ct_ns   = "http://schemas.openxmlformats.org/package/2006/content-types"
slide_ct = "application/vnd.openxmlformats-officedocument.presentationml.slide+xml"
slide_rt = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide"

paths = [os.path.join(SLIDES_DIR, f) for f in FILES
         if os.path.exists(os.path.join(SLIDES_DIR, f))]
print(f"Found {len(paths)} files")

tmp  = tempfile.mkdtemp()
base = os.path.join(tmp, "base")
with zipfile.ZipFile(paths[0], 'r') as z:
    z.extractall(base)

slide_n   = 1
media_dir  = os.path.join(base, "ppt", "media");  os.makedirs(media_dir, exist_ok=True)
rels_dir   = os.path.join(base, "ppt", "slides", "_rels")
slides_dir = os.path.join(base, "ppt", "slides")
prs_path   = os.path.join(base, "ppt", "presentation.xml")
prs_rels   = os.path.join(base, "ppt", "_rels", "presentation.xml.rels")
ct_path    = os.path.join(base, "[Content_Types].xml")

prs_tree  = etree.parse(prs_path);  prs_root  = prs_tree.getroot()
rels_tree = etree.parse(prs_rels);  rels_root = rels_tree.getroot()
ct_tree   = etree.parse(ct_path);   ct_root   = ct_tree.getroot()

existing_exts = {e.get("Extension") for e in ct_root if e.tag == f"{{{ct_ns}}}Default"}
for ext in ("jpg", "jpeg"):
    if ext not in existing_exts:
        d = etree.SubElement(ct_root, f"{{{ct_ns}}}Default")
        d.set("Extension", ext); d.set("ContentType", "image/jpeg")

sld_id_lst = prs_root.find(f"{{{prs_ns}}}sldIdLst")
max_id  = max(int(e.get("id", 256)) for e in sld_id_lst) if len(sld_id_lst) else 256
max_rid = max((int(re.search(r'\d+', e.get("Id","0")).group())
               for e in rels_root if re.search(r'\d+', e.get("Id",""))), default=10)

for src_pptx in paths[1:]:
    slide_n += 1
    src_tmp = os.path.join(tmp, f"s{slide_n}")
    with zipfile.ZipFile(src_pptx, 'r') as z:
        z.extractall(src_tmp)

    src_media = os.path.join(src_tmp, "ppt", "media")
    media_map = {}
    if os.path.exists(src_media):
        for mf in os.listdir(src_media):
            new_name = f"s{slide_n}_{mf}"
            shutil.copy2(os.path.join(src_media, mf), os.path.join(media_dir, new_name))
            media_map[mf] = new_name

    src_rels_file = os.path.join(src_tmp, "ppt", "slides", "_rels", "slide1.xml.rels")
    with open(src_rels_file, encoding='utf-8') as f:
        rels_str = f.read()
    for old, new in media_map.items():
        rels_str = rels_str.replace(f"../media/{old}", f"../media/{new}")
    with open(os.path.join(rels_dir, f"slide{slide_n}.xml.rels"), 'w', encoding='utf-8') as f:
        f.write(rels_str)

    shutil.copy2(
        os.path.join(src_tmp, "ppt", "slides", "slide1.xml"),
        os.path.join(slides_dir, f"slide{slide_n}.xml")
    )

    part = f"/ppt/slides/slide{slide_n}.xml"
    if not any(e.get("PartName") == part for e in ct_root):
        e = etree.SubElement(ct_root, f"{{{ct_ns}}}Override")
        e.set("PartName", part); e.set("ContentType", slide_ct)

    max_rid += 1; max_id += 1
    rid = f"rId{max_rid}"
    rel = etree.SubElement(rels_root, f"{{{pkg_ns}}}Relationship")
    rel.set("Id", rid); rel.set("Type", slide_rt); rel.set("Target", f"slides/slide{slide_n}.xml")
    sld = etree.SubElement(sld_id_lst, f"{{{prs_ns}}}sldId")
    sld.set("id", str(max_id)); sld.set(f"{{{r_ns}}}id", rid)
    print(f"  + {os.path.basename(src_pptx)}")

for tree, path in [(prs_tree, prs_path), (rels_tree, prs_rels), (ct_tree, ct_path)]:
    tree.write(path, xml_declaration=True, encoding='UTF-8', standalone=True)

# Перезаписываем напрямую (без os.remove — не работает на Windows-монтировании)
with open(OUT_FILE, 'wb') as fout:
    with zipfile.ZipFile(fout, 'w', zipfile.ZIP_DEFLATED) as zout:
        for root_dir, dirs, files in os.walk(base):
            for file in files:
                abs_path = os.path.join(root_dir, file)
                zout.write(abs_path, os.path.relpath(abs_path, base))

shutil.rmtree(tmp)
print(f"\nUpdated → {OUT_FILE}")
print(f"Size: {os.path.getsize(OUT_FILE)/1024/1024:.1f} MB, Slides: {slide_n}")
