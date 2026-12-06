# ELORA — Tecnologia e educação para uma sociedade mais inclusiva

![ODS 4](https://img.shields.io/badge/ODS_4-Educação_de_qualidade-C5192D) ![Arduino](https://img.shields.io/badge/Arduino-UNO-00878F) ![Web Serial](https://img.shields.io/badge/Web-Serial-850c40)

Aplicativo de apoio ao aprendizado inicial do sistema Braille e análise preliminar de uma célula tátil de seis pontos. Curso Técnico em Desenvolvimento de Sistemas — E.E. Prof. Luiz Gonzaga de Camargo Fleury.

## Autoria e contribuições
**Idealização, desenvolvimento tecnológico e orientação:** Profa. Me. Mônica de Souza Oliveira do Nascimento. Concepção, arquitetura tecnológica, viabilização dos recursos materiais e orientação científica, técnica e pedagógica.

**Participação discente:** Carlos Eduardo Oliveira França da Silva. Crédito de participação efetiva informado pela orientadora.

Créditos de contribuição não constituem declaração de titularidade patrimonial exclusiva nem licença de reutilização.

## Navegação
- [Publicação no Render](documentacao/RENDER.md)
- [Tutorial completo do hardware](hardware/README.md)
- [Mapa elétrico](hardware/mapa-eletrico.svg)
- [Firmware Arduino UNO](hardware/arduino/BRAILLE_UP_WEB_INTEGRADO/BRAILLE_UP_WEB_INTEGRADO.ino)
- [Simulação Wokwi](hardware/wokwi/README.md)
- [Protocolo e testes](hardware/PROTOCOLO-E-TESTES.md)
- [Manual da aplicação](documentacao/SOFTWARE.md)
- [Autoria e memorial](documentacao/AUTORIA-E-MEMORIAL.md)
- [Referências](documentacao/REFERENCIAS.md)

## Estrutura
`web/` contém o software e o laboratório virtual. `hardware/` e `documentacao/` permanecem fora do diretório publicado. Não há dependências npm ou servidor de aplicação. O ZIP original entregue continha HTML/CSS/JS, não React; o banner descreve uma etapa React. Esta versão preserva a integração HTML/CSS/JS fornecida.

**Atenção:** protótipo experimental, não validado para contato tátil. Testar sem carga e sem toque. A simulação não certifica a segurança do circuito.


### Trilha instrumental
A página inicial inclui uma melodia original sintetizada com timbre de teclado. Não é a gravação da estudante. A reprodução é opcional e pausada durante a fala da plataforma.

### Homenagem musical
A seção “A melodia que nos inspira” faz referência a **Let It Be — The Beatles (1970)**, interpretada ao teclado por Elora, conforme identificação confirmada pela orientadora. [Apresentação original no Instagram da escola](https://www.instagram.com/reel/Dbep4yKMTYc/). O áudio de fundo é independente da apresentação. A gravação e a fotografia da estudante não são redistribuídas neste repositório.
