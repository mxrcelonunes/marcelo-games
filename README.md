# Marcelo Games

Cinco jogos de festa em português, para jogar num celular só ou cada um no seu: **Cidade Dorme · Rolê Edition**, **Não Pode**, **Quem Sou Eu?**, **Eu Duvido!** e **Brasileirão de Botão**.

No ar em https://jogos.mxrcelo.io

- `src/` código dos jogos (JavaScript e CSS puros, sem framework)
- `build.py` junta tudo em `site/` e em `marcelo-games.html` (arquivo único)
- `server.ts` entrega o site e repassa as mensagens das salas online (Bun). Nada é gravado: a partida vive no celular do anfitrião
- `docker-compose.yml` como roda no servidor

Rodar no computador: `python3 build.py && bun run server.ts` e abrir http://localhost:8080

QR code: [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator), licença MIT. Fontes Bungee, Limelight e Figtree, licença SIL OFL.
