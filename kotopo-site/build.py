#!/usr/bin/env python3
"""Assemble le site KoToPo : dist/index.html (site autonome) et artifact/index.html (aperçu)."""
import json, os, pathlib, shutil
root = pathlib.Path(__file__).resolve().parent
src = root / "src"
LANGS = ["fr", "eo", "ar", "ca", "es", "en", "ko", "zh", "nl", "ru", "it", "de", "id"]
css = (src / "styles.css").read_text(encoding="utf-8")
arch = json.loads((root / "data" / "archives.json").read_text(encoding="utf-8"))
parts = ["window.KTP_ARCHIVES=" + json.dumps(arch, ensure_ascii=False, separators=(",", ":")) + ";"]
for l in LANGS:
    f = src / "i18n" / f"{l}.js"
    if f.exists():
        parts.append(f.read_text(encoding="utf-8"))
parts.append((src / "app.js").read_text(encoding="utf-8"))
data = "\n".join(parts).replace("</script", "<\\/script")
body = (src / "shell.html").read_text(encoding="utf-8").replace("/*CSS*/", css).replace("/*DATA*/", data)
# version artifact (le squelette est ajouté à la publication)
(root / "artifact").mkdir(exist_ok=True)
(root / "artifact" / "index.html").write_text(body, encoding="utf-8")
# version autonome
full = ('<!doctype html>\n<html lang="fr">\n<head>\n<meta charset="utf-8">\n'
        '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
        '<link rel="icon" href="images/logo250t.gif">\n'
        + body.replace("<button class=\"skip\"", "</head>\n<body>\n<button class=\"skip\"", 1) + "\n</body>\n</html>\n")
dist = root / "dist"
dist.mkdir(exist_ok=True)
(dist / "index.html").write_text(full, encoding="utf-8")
shutil.copytree(root / "images", dist / "images", dirs_exist_ok=True)
shutil.copy(root / "programme.js", dist / "programme.js")
# catalogue de la bibliothèque, chargé seulement sur la page Bibliothèque
cat = json.loads((root / "data" / "catalogue.json").read_text(encoding="utf-8"))
(dist / "catalogue.js").write_text("window.KTP_CATALOGUE=" + json.dumps(cat, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
print("ok", len(full) // 1024, "Ko")
