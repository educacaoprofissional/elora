# Protocolo serial do BRAILLE-UP! (9600 baud, linhas terminadas em LF)

Site -> Arduino:
- `CHAR:A` .. `CHAR:Z`: solicita acionar a letra do alfabeto; os relés correspondentes recebem comando no mesmo instante lógico.
- `CLEAR`: desliga imediatamente todos os canais e cancela acionamento atual.
- `TEST`: testa os seis canais em paralelo, com o mesmo limite de pulso e descanso do programa.
- `STATUS`: consulta estado.

Arduino -> Site:
- `READY`: inicialização concluída.
- `ACK:CHAR:X`: solicitação aceita para letra X (para TEST aparece X).
- `ON:X:1,2,`: canais comandados em nível ativo. **Não confirma movimento físico.**
- `OFF:ALL`: canais comandados para desligar.
- `COOLDOWN:12345`: solicitação recusada; faltam 12345 ms de descanso.
- `BUSY:ACTIVE`: solicitação recusada; um acionamento já está ocorrendo.
- `ACK:CLEAR`: comando de parada recebido.
- `ERR:INVALID_LETTER`, `ERR:UNKNOWN_COMMAND`, `ERR:TOO_LONG`: erros de protocolo.
- `STATUS:ACTIVE` e `STATUS:READY`.

## Teste de integração recomendado
1. Sem alimentação de solenoides, clique B no site: devem receber comando os canais 1 e 2.
2. Clique Q: o protocolo deve apresentar os pontos 1,2,3,4,5. Verifique sem carga o acionamento dos 5 relés.
3. Clique no botão STOP / PARAR enquanto um pulso estiver ativo; observe `OFF:ALL`.
4. Antes de um novo teste, aguarde o descanso. Se o site indicar `COOLDOWN`, o comando não foi executado.
5. Só depois de revisão elétrica especializada, alimentar as bobinas com 6 V regulados e testar individualmente, sem dedos sobre os pontos.

## Ajustes no firmware
`TEMPO_ATIVO_MS = 1200` e `TEMPO_DESCANSO_MS = 15000` ficam no início do `.ino`. Eles são valores *provisórios*, e não devem ser aumentados sem validação elétrica e térmica.
