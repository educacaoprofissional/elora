# Tutorial de hardware — Elora

**Idealização, desenvolvimento tecnológico e orientação:** Profa. Me. Mônica de Souza Oliveira do Nascimento. Concepção, arquitetura tecnológica, viabilização dos recursos materiais e orientação científica, técnica e pedagógica.

**Participação discente:** Carlos Eduardo Oliveira França da Silva. Crédito de participação efetiva informado pela orientadora.

Créditos de contribuição não constituem declaração de titularidade patrimonial exclusiva nem licença de reutilização.

## Componentes
Arduino UNO; módulo de relés de oito canais ativo em LOW (seis usados); seis solenoides JF-0530B declarados 6 V; fonte regulada adequada às cargas; alimentação de controle 5 V compatível com o módulo; proteção contra transientes indutivos dimensionada; fusível e corte físico de energia; estrutura mecânica e cabos. A corrente nominal, dissipação, modelo do módulo e dimensionamento da fonte devem ser confirmados nos componentes reais.

## Pinagem do firmware recebido
| Ponto | Arduino | Entrada do relé |
|---|---|---|
| 1 | D2 | IN1 |
| 2 | D3 | IN2 |
| 3 | D4 | IN3 |
| 4 | D5 | IN4 |
| 5 | D6 | IN5 |
| 6 | D7 | IN6 |

[Mapa elétrico conceitual](mapa-eletrico.svg).

## Montagem e testes
1. Desenergize todas as fontes. Confira o modelo e a tensão dos solenoides e do módulo. Não aplique 12/15 V às bobinas de 6 V.
2. Conecte D2–D7 a IN1–IN6. Controle 5 V e referência GND conforme o modelo específico do módulo; módulos optoisolados podem exigir configuração diferente. Nunca use D1/TX como alimentação.
3. Para cada canal, o circuito de potência conceitual é +6 V regulado → fusível/corte → COM → NO → bobina → retorno 0 V. O diodo de roda livre, quando adequado à bobina DC, fica em paralelo, cátodo no positivo. Dimensionamento e proteção devem ser verificados por profissional habilitado. Não alimentar bobinas pelo Arduino.
4. Sem alimentação das bobinas, carregue o firmware Arduino UNO via Arduino IDE. Selecione placa e porta. Abra o monitor serial 9600 baud, LF.
5. Envie CHAR:A e observe canal 1. Após descanso, envie CHAR:B (1,2). Teste CLEAR. Compare logs com [protocolo](PROTOCOLO-E-TESTES.md).
6. Feche a IDE e teste a integração web com relés sem carga. Só após revisão elétrica/térmica especializada, considere testes individuais energizados, sem toque e com corte físico acessível.

Pulso de 1,2 s e descanso de 15 s são provisórios, não limites térmicos validados. Não usar como dispositivo tátil com alunos sem avaliação de força, temperatura, proteção e geometria. Não há sensor de movimento.
