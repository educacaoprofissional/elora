# BRAILLE-UP! — Site Web integrado ao Arduino UNO

Esta entrega usa diretamente os arquivos enviados pela equipe (site HTML/CSS/JS sem Node, npm ou instalação de dependências e firmware Arduino). Preserva a interface e as atividades; adiciona comunicação USB bidirecional.

## Conteúdo
- `index.html`, `styles.css`, `app.js`: sistema web com Web Serial e feedback de retorno do Arduino.
- `arduino/BRAILLE_UP_WEB_INTEGRADO/BRAILLE_UP_WEB_INTEGRADO.ino`: firmware compatível com o site.
- `PROTOCOLO_E_TESTES.md`: comandos, testes e limitações.

## Passo a passo
1. Primeiro, confirme a fiação de alimentação do protótipo **desligado**. Solenoides informados como JF-0530B de **6 V**, conversor regulado em **6 V**. Não utilizar os 15 V de testes anteriores. Os relés precisam de alimentação de controle estável em 5 V; nunca use TX/D1 como alimentação.
2. No computador com Arduino IDE, abra a pasta `arduino/BRAILLE_UP_WEB_INTEGRADO` e carregue o arquivo `.ino` no Arduino UNO. Este passo precisa ser feito uma vez ao atualizar o firmware.
3. Primeiro teste apenas o controle/relés **sem energizar os solenoides**. Confirme as entradas IN1..IN6 nos pinos Arduino D2..D7.
4. Publique `index.html`, `styles.css` e `app.js` na raiz do repositório GitHub Pages (HTTPS). Não é necessário colocar a pasta Arduino no site.
5. Ligue o Arduino ao computador via USB. Abra o site pelo **Chrome ou Edge no computador**, não por arquivo `file://`.
6. Feche o Monitor Serial da IDE para liberar a porta. Clique `Conectar Arduino`, escolha a porta, aguarde a reinicialização do Arduino.
7. Na seção **Aprender letras**, clique em A, B, C... O site envia `CHAR:A`, `CHAR:B`, etc. e exibe confirmações reais recebidas do firmware; clique **PARAR** para desligar.
8. Consulte as **Mensagens do Arduino** na lateral para diagnosticar comandos recusados por descanso, por exemplo `COOLDOWN:14920`.

## Restrições importantes
- O tempo de acionamento deste firmware foi limitado a **1,2 s** de teste em vez de herdar os 4 segundos anteriores: os 4 segundos não foram validados termicamente. O descanso de **15 s** também é provisório e não certifica resfriamento.
- **Ainda não é uma célula aprovada para leitura tátil**. Nunca teste tocando os pontos ou com alunos antes de comprovar tensão, corrente, temperatura, proteção, folgas mecânicas e limites do fabricante.
- O site confirma comandos e estados informados pelo Arduino, **mas não mede fisicamente** se os seis pontos subiram; para confirmar movimento seria necessário sensor/feedback.
- O visor físico mencionado anteriormente ainda não foi integrado: faltam modelo e pinagem dele.
- Para funcionamento sem internet, pode-se servir a mesma pasta em `localhost`; a abertura direta via `file://` não habilita Web Serial de forma confiável.
