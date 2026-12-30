#!/usr/bin/env python3
"""Monta o Marcelo Games: site/ (para o servidor) e marcelo-games.html (arquivo único)."""
import pathlib,shutil,hashlib,re
R=pathlib.Path(__file__).parent;S=R/'src';O=R/'site'
JS=['data','core','ui','cidade','naopode','quem','duvido','botao','main']
js='\n'.join((S/f'{n}.js').read_text() for n in JS)
qr=(S/'vendor/qrcode.js').read_text()
css=(S/'style.css').read_text()
fonts="""@font-face{font-family:Bungee;src:url(fonts/bungee.woff2) format('woff2');font-display:swap}
@font-face{font-family:Limelight;src:url(fonts/limelight.woff2) format('woff2');font-display:swap}
@font-face{font-family:Figtree;src:url(fonts/figtree.woff2) format('woff2');font-weight:300 900;font-display:swap}
"""
body='<body><div id="app"></div><div id="toast" class="toast off" role="status" aria-live="polite"></div><noscript>Ligue o JavaScript do navegador para jogar.</noscript>\n'
base='<!DOCTYPE html>\n<html lang="pt-BR"><head><meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n<meta name="theme-color" content="#1d1712">\n<title>Marcelo Games</title>\n<meta name="description" content="Cinco jogos de festa para jogar com a turma: num celular só ou cada um no seu.">\n'
site=base+'''<meta name="mg-server" content="1"><meta name="robots" content="noindex">
<meta property="og:title" content="Marcelo Games"><meta property="og:description" content="Entra na sala e joga com a turma."><meta property="og:image" content="https://jogos.mxrcelo.io/og.png"><meta property="og:type" content="website">
<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="icon-180.png">
<link rel="preload" href="fonts/bungee.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="app.css"></head>
'''+body+'<script src="app.js"></script></body></html>\n'
O.mkdir(exist_ok=True);(O/'fonts').mkdir(exist_ok=True)
(O/'app.css').write_text(fonts+css);(O/'app.js').write_text(qr+'\n'+js);(O/'index.html').write_text(site)
ver=hashlib.sha256(((O/'app.css').read_text()+(O/'app.js').read_text()+site).encode()).hexdigest()[:10]
(O/'sw.js').write_text((S/'sw.js').read_text().replace('__VER__',ver))
gf='<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link href="https://fonts.googleapis.com/css2?family=Bungee&family=Figtree:wght@400;500;600;700;800;900&family=Limelight&display=swap" rel="stylesheet">\n'
assert '</script' not in js
busca='<meta name="claude:search" content="Coletânea de jogos de festa em português, em tema escuro com cara de fliperama: Cidade Dorme (tipo máfia ou lobisomem), Não Pode (palavras proibidas, tipo tabu), Quem Sou Eu (jogo da testa), Eu Duvido (verdade ou mentira) e Brasileirão de Botão (futebol de botão). Dá para jogar num celular só ou em sala online por código.">\n'
(R/'marcelo-games.html').write_text(base.replace('</title>\n','</title>\n'+busca,1)+gf+'<style>'+css+'</style></head>\n'+body+'<script>'+js+'</script></body></html>\n')
print('versão',ver,{p.name:p.stat().st_size for p in O.iterdir() if p.is_file()})
