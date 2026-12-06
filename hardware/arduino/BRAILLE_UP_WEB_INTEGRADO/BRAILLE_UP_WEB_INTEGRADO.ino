/*
 * ELORA (antigo BRAILLE-UP!) - integracao SITE WEB <-> ARDUINO UNO
 * Compatível com a interface web enviada pela equipe.
 * 9600 baud / USB / protocolo com uma linha por comando.
 * D2..D7 --> IN1..IN6 dos reles ATIVOS EM LOW.
 *
 * SEGURANCA:
 * - Solenoides JF-0530B declarados 6 V: NAO aplicar 12/15 V.
 * - Fonte e step-down regulados em 6 V para atuadores;
 *   alimentacao de controle dos reles em 5 V, NUNCA Arduino TX/D1.
 * - TEMPO_ATIVO_MS de 1200 ms: valor provisório para TESTES SEM TOQUE,
 *   NAO e tempo termico validado, nem suficiente para leitura tatil.
 * - 4 segundos da versao antiga NAO foram validados como seguros.
 * - Firmware / stop por USB nao substituem protecao eletrica ou
 *   chave fisica de corte da alimentacao.
 * - O site NAO mede se os pinos realmente subiram.
 */
#include <Arduino.h>

const uint8_t MASCARA_RELES_PORTD = 0b11111100;
const unsigned long TEMPO_ATIVO_MS = 1200UL; // teste curto, nao uso tatil
const unsigned long TEMPO_DESCANSO_MS = 15000UL; // provisório, nao certifica resfriamento

// bit 0 = ponto 1; bit 5 = ponto 6
const uint8_t BRAILLE[26] = {
  0b000001, // A 1
  0b000011, // B 1,2
  0b001001, // C 1,4
  0b011001, // D 1,4,5
  0b010001, // E 1,5
  0b001011, // F 1,2,4
  0b011011, // G 1,2,4,5
  0b010011, // H 1,2,5
  0b001010, // I 2,4
  0b011010, // J 2,4,5
  0b000101, // K 1,3
  0b000111, // L 1,2,3
  0b001101, // M 1,3,4
  0b011101, // N 1,3,4,5
  0b010101, // O 1,3,5
  0b001111, // P 1,2,3,4
  0b011111, // Q 1,2,3,4,5
  0b010111, // R 1,2,3,5
  0b001110, // S 2,3,4
  0b011110, // T 2,3,4,5
  0b100101, // U 1,3,6
  0b100111, // V 1,2,3,6
  0b111010, // W 2,4,5,6
  0b101101, // X 1,3,4,6
  0b111101, // Y 1,3,4,5,6
  0b110101  // Z 1,3,5,6
};

bool ativo=false;
bool temDescanso=false;
unsigned long inicioAcionamento=0;
unsigned long inicioDescanso=0;
char bufferComando[24];
uint8_t tamanhoComando=0;

void desligar(){ PORTD |= MASCARA_RELES_PORTD; }
void acionar(uint8_t mascara){
  // Saidas no mesmo instante logico; os relés tem atraso mecanico.
  uint8_t bits=(uint8_t)((~mascara & 0x3F) << 2);
  PORTD=(uint8_t)((PORTD & (uint8_t)~MASCARA_RELES_PORTD) | bits);
}
unsigned long tempoRestante(unsigned long agora){
  if(!temDescanso) return 0;
  unsigned long decorrido=agora-inicioDescanso;
  return decorrido>=TEMPO_DESCANSO_MS ? 0 : TEMPO_DESCANSO_MS-decorrido;
}
void finalizarPulso(unsigned long agora){
  desligar();
  if(ativo){
    ativo=false;
    temDescanso=true;
    inicioDescanso=agora;
    Serial.println(F("OFF:ALL"));
  }
}
void parada(unsigned long agora){
  finalizarPulso(agora);
  desligar();
  Serial.println(F("ACK:CLEAR"));
}
void iniciarPontos(uint8_t mascara, char letra, unsigned long agora){
  if(ativo){ Serial.println(F("BUSY:ACTIVE")); return; }
  unsigned long restante=tempoRestante(agora);
  if(restante){
    Serial.print(F("COOLDOWN:"));Serial.println(restante);
    return;
  }
  temDescanso=false;
  acionar(mascara);
  ativo=true;
  inicioAcionamento=agora;
  Serial.print(F("ACK:CHAR:"));Serial.println(letra);
  Serial.print(F("ON:"));Serial.print(letra);Serial.print(':');
  for(uint8_t i=0;i<6;i++) if(mascara & (1<<i)){
    Serial.print(i+1); Serial.print(',');
  }
  Serial.println();
}
void lerComando(const char* cmd,unsigned long agora){
  if(!strcmp(cmd,"CLEAR") || !strcmp(cmd,"P")) {parada(agora);return;}
  if(!strcmp(cmd,"STATUS")){
    if(ativo) Serial.println(F("STATUS:ACTIVE"));
    else if(tempoRestante(agora)){
      Serial.print(F("COOLDOWN:"));Serial.println(tempoRestante(agora));
    }else Serial.println(F("STATUS:READY"));
    return;
  }
  if(!strcmp(cmd,"TEST")){
    // TEST = teste dos 6 pontos, mesmo limite de tempo.
    iniciarPontos(0x3F,'X',agora);
    return;
  }
  if(!strncmp(cmd,"CHAR:",5) && cmd[5] && !cmd[6]){
    char c=cmd[5];
    if(c>='a' && c<='z') c-=('a'-'A');
    if(c>='A' && c<='Z') iniciarPontos(BRAILLE[c-'A'],c,agora);
    else Serial.println(F("ERR:INVALID_LETTER"));
    return;
  }
  // Compatibilidade com comandos antigos de uma letra, sem usar
  // I/H/T como comandos de sequencia durante operacao web.
  if(cmd[0] && !cmd[1]){
    char c=cmd[0];
    if(c>='a' && c<='z') c-=('a'-'A');
    if(c>='A' && c<='Z'){iniciarPontos(BRAILLE[c-'A'],c,agora);return;}
  }
  Serial.println(F("ERR:UNKNOWN_COMMAND"));
}
void setup(){
  // Protege da energizacao inesperada durante setup.
  PORTD |= MASCARA_RELES_PORTD;
  DDRD |= MASCARA_RELES_PORTD;
  desligar();
  Serial.begin(9600);
  Serial.println(F("BRAILLE-UP-WEB-V1"));
  Serial.println(F("READY"));
}
void loop(){
  unsigned long agora=millis();
  if(ativo && agora-inicioAcionamento>=TEMPO_ATIVO_MS) finalizarPulso(agora);
  while(Serial.available()){
    char c=(char)Serial.read();
    if(c=='\r') continue;
    if(c=='\n'){
      bufferComando[tamanhoComando]='\0';
      if(tamanhoComando) lerComando(bufferComando,millis());
      tamanhoComando=0;
    }else if(tamanhoComando<sizeof(bufferComando)-1){
      bufferComando[tamanhoComando++]=c;
    }else{
      tamanhoComando=0;
      Serial.println(F("ERR:TOO_LONG"));
    }
  }
}
