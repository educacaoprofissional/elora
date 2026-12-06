# Publicação no Render

1. Extraia o ZIP. Crie um repositório GitHub (ex.: `educacaoprofissional/elora-integrado`) para não substituir a landing page existente.
2. Envie o conteúdo da pasta do pacote: `web`, `hardware`, `documentacao`, `README.md`, `render.yaml`, `.gitignore`. Commit na branch `main`.
3. No [Render](https://dashboard.render.com/), escolha New → Static Site e conecte o repositório.
4. Name: `elora` (ou outro disponível); Branch: `main`; Root Directory: deixe vazio; Build Command: `echo "Elora - site estatico pronto"`; Publish Directory: `web`.
5. Clique Create Static Site. Abra a URL HTTPS fornecida. A plataforma está em `/` e o laboratório em `/laboratorio/`.
6. Teste primeiro sem Arduino. A conexão USB exige Chrome/Edge desktop, permissão do usuário e dispositivo ligado ao computador. Não ocorre no servidor Render.

Para atualizar, faça commit dos arquivos alterados. Não publique a pasta de firmware como diretório web.

Teste local opcional: `python -m http.server 8000 --directory web`, depois `http://localhost:8000`. Sem Python local, use Render.
