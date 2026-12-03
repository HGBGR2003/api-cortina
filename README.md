# Cortina Automatizada

## Resumo

Projeto de uma cortina que abre e fecha sozinha com um motor de passo controlado por um Arduino Uno.
No modo automático, ela reage à luz ambiente medida por um sensor LDR, e dois fins de curso avisam quando a cortina chegou ao fim.
O Arduino se conecta ao Wi-Fi por um módulo ESP-01 e conversa com uma API, que oferece uma página web para controlar a cortina pelo computador ou pelo celular.

## Estrutura do repositório

- animation: animação (simulação) da cortina feita em React, para visualizar o funcionamento sem o hardware.
- arduino-cortina: firmware do Arduino (cortina_firmware.ino).
- proteus: projeto do circuito no Proteus 8, com o firmware já compilado (cortina_firmware.ino.hex).
- cortina: API em Java com Spring Boot, que também serve a página web de controle.

## Como rodar a animação

Precisa do Node.js instalado.

- Entre na pasta animation
- npm install
- npm run dev
- Abra no navegador o endereço que aparecer no terminal (normalmente http://localhost:5173)

## Como rodar a API e a página web

Precisa do Java 25 instalado.

- Entre na pasta cortina
- No Windows: mvnw spring-boot:run (no Linux ou Mac: ./mvnw spring-boot:run)
- Abra http://localhost:8080 no navegador
- Informe o token cortina-secret-token-2025 (definido em application.properties)
- Para abrir pelo celular, ele precisa estar na mesma rede que o computador. Use http://IP-DO-COMPUTADOR:8080 e libere a porta 8080 no Firewall do Windows, se for necessário.

## Como gravar o Arduino

- Abra arduino-cortina/cortina_firmware/cortina_firmware.ino na Arduino IDE
- Instale a biblioteca Stepper (Ferramentas > Gerenciar Bibliotecas)
- Selecione a placa Arduino Uno e a porta COM, e clique em Carregar
- Abra o Monitor Serial em 9600 baud com "Nova linha" e configure a rede:
- REDE nome-da-rede
- SENHA senha-da-rede
- HOST IP-do-computador-com-a-API
- CONECTAR

A rede, a senha e o IP ficam salvos no Arduino, então não é preciso regravar o código ao trocar de rede. O comando HELP lista os outros comandos (ABRIR, FECHAR, PARAR, AUTO, STATUS, TEMPO etc.).

## Como rodar a simulação no Proteus

- Abra proteus/Cortina-automatizada.pdsprj no Proteus 8
- Confira se o Arduino da simulação está apontando para o arquivo cortina_firmware.ino.hex da mesma pasta
- Inicie a simulação

## Observações

- O ESP-01 só se conecta a redes Wi-Fi de 2,4 GHz e precisa estar configurado em 9600 baud.
- O sistema liga parado, em modo manual. O modo automático é ligado pela página ou pelo comando AUTO.
- Por segurança, o motor para sozinho se girar mais que o tempo máximo (padrão 30 s) sem acionar um fim de curso. Ajuste com o comando TEMPO segundos.
- A versão atual do firmware é a da pasta arduino-cortina. A cópia em cortina/arduino é antiga.
