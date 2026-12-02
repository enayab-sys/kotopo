# Mettre à jour le catalogue de la bibliothèque

Le site lit `data/catalogue.json`, extrait du PDF `catalogue.pdf` (export du tableur de la bibliothèque).

    pdftotext -bbox catalogue.pdf /tmp/bbox.html
    python3 tools/catalogue/1_mots.py   /tmp/bbox.html  /tmp/lignes.json
    python3 tools/catalogue/2_lignes.py /tmp/lignes.json /tmp/rangs.json
    python3 tools/catalogue/3_livres.py /tmp/rangs.json data/catalogue.json
    python3 build.py

Chaque livre : [rayon, auteur, titre, code langue/pays, cote].
Le mieux reste d'exporter directement le tableur (.ods) en CSV : l'extraction depuis le PDF
laisse quelques auteurs et titres mal coupés.
