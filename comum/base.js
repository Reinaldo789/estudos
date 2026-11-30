/* ==========================================================
   base.js — cores por amperagem, significado das siglas e a lista de versões.
   Carregado por todas as páginas, antes dos arquivos de dados de cada veículo.
   Cada arquivo de dados faz VERSOES.push({...}) com as suas versões.
   Para uma sigla ou cor nova, acrescente aqui.
   ========================================================== */
const CORES = {7.5:["#8b5a2b","#fff"],10:["#d64545","#fff"],15:["#6bb7e8","#08243a"],20:["#f2c230","#2b2200"],25:["#ececec","#222"],30:["#4caf6a","#06260f"],40:["#f08a24","#2b1500"],50:["#d64545","#fff"],80:["#ececec","#222"],100:["#3a6fd8","#fff"]};
// cores usadas por outros veículos (4A rosa e 3A violeta: tabela da Volkswagen; 5A bronze, 60A e 140A: Hilux 2016)
Object.assign(CORES, {3:["#a78bdb","#fff"], 4:["#f3a6c4","#3a0f20"], 5:["#c4a77d","#222"], 60:["#3a6fd8","#fff"], 140:["#9aa5b1","#111"]});

const GLOS = {
 "PTC NO.1":"Aquecedor elétrico auxiliar 1","PTC NO.2":"Aquecedor elétrico auxiliar 2",
 "PWR SEAT":"Banco elétrico","RR CLR":"Ar-condicionado traseiro","FR HTR":"Ventilador do ar-condicionado/aquecedor",
 "ABS NO.1":"ABS (circuito 1)","ABS NO.2":"ABS (circuito 2)","ALT":"Alternador (carga da bateria)",
 "GLOW":"Velas aquecedoras (pré-aquecimento)","BATT P/I":"Alimentação direta da bateria","AM2":"Alimentação da partida e ignição",
 "MAIN":"Alimentação principal dos faróis","H-LP RH":"Farol direito (alto)","H-LP LH":"Farol esquerdo (alto)",
 "H-LP RL":"Farol direito (baixo)","H-LP LL":"Farol esquerdo (baixo)",
 "EFI No.2":"Injeção eletrônica 2","EFI":"Injeção eletrônica","ECU-B No.2":"Alimentação permanente da central 2",
 "ECU-B":"Alimentação permanente da central","RAD":"Rádio","DOME":"Luzes internas","A/F":"Sensor de oxigênio (sonda lambda)",
 "ALT-S":"Sinal de controle do alternador","TURN-HAZ":"Setas e pisca-alerta","DCC":"Alimentação permanente (ECU-B, DOME, RAD)",
 "EDU":"Módulo de acionamento dos injetores","SIREN":"Sirene do alarme","ETCS":"Acelerador eletrônico",
 "A/PUMP":"Bomba de ar das emissões","FOG":"Faróis de neblina","HORN":"Buzina","PWR OUT":"Tomada de energia",
 "TAIL":"Lanternas e iluminação do painel","STOP":"Luz de freio","OBD":"Conector de diagnóstico (scanner)",
 "INJ":"Injetores","ECU-IG & GAUGE":"Central e painel com chave ligada","WIP":"Limpador e lavador do para-brisa",
 "IGN":"Ignição","ACC":"Acessórios (chave na posição ACC)","CIG":"Acendedor de cigarros","MET":"Instrumentos do painel",
 "A/C":"Ar-condicionado","ST":"Motor de partida","AM1":"Alimentação principal (chave ligada)","IG1":"Alimentação da ignição",
 "S-HTR":"Aquecedor do banco","4WD":"Tração 4x4","DOOR":"Travas e vidros","DEF":"Desembaçador do vidro traseiro",
 "MIR HTR":"Desembaçador dos retrovisores","MIR-HTR":"Desembaçador dos retrovisores","PWR":"Vidros elétricos"
};
Object.assign(GLOS, {
 "CLR RR":"Ar-condicionado traseiro", "AIR PMP":"Bomba de ar das emissões", "DCU-MAIN":"Módulo da bomba de ureia (principal)"
});

const VERSOES = [];
