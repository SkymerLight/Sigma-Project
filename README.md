<p align="center"><img src="build/icon-256.png" width="128" alt="Sigma Dual"></p>

# Sigma Dual

Duas contas do [Sigma Project](https://poke.sigmaproject.online/play) em uma janela, no Windows.

## Baixar

**[⬇️ Sigma-Dual-Windows-x64.zip](https://github.com/SkymerLight/Sigma-Project/releases/latest/download/Sigma-Dual-Windows-x64.zip)** (Windows 10/11, 64 bits)

1. Extraia o ZIP inteiro para uma pasta.
2. Dê dois cliques em `SigmaDual.exe`.
3. Entre com uma conta de cada lado.

Se o Windows avisar "aplicativo não reconhecido", clique em **Mais informações → Executar assim mesmo** (o programa não tem assinatura digital).

Baseado no [Leveling Dual](https://github.com/bruno220218/leveling-dual) (bruno220218, SkymerLight e joaovili). Aplicativo independente, sem vínculo oficial com o Sigma Project.

## Funções

- Lado a lado ou empilhado, com a faixa do meio arrastável (duplo clique centraliza)
- Ampliar uma conta sem fechar a outra (Esc volta)
- Sessões separadas (cookies e armazenamento próprios para cada conta)
- Janelinha flutuante por cima de tudo
- Zoom, som e recarregar por conta; nome, cor e ícone de cada conta
- Recarregar automático a cada X minutos/horas
- Modo economia: FPS menor para a conta em segundo plano e limpeza de memória
- Login automático com e-mail e senha, guardados criptografados pelo Windows (DPAPI)
- Aviso quando sair versão nova
- Português, inglês e espanhol

## Atalhos

| Atalho | Ação |
|---|---|
| Ctrl+1 / Ctrl+2 | ativa a conta 1 ou 2 |
| Ctrl+Tab | troca de conta |
| Ctrl+Shift+1 / 2 | amplia a conta (Esc volta) |
| F5 ou Ctrl+R | recarrega a conta ativa |
| Ctrl+Shift+R | recarrega as duas |
| Ctrl+M | som da conta ativa |
| Ctrl + / − / 0 | zoom da conta ativa |
| Ctrl+B | esconde/mostra a barra |
| Ctrl+P | janelinha flutuante |
| F11 | tela cheia |

## Desenvolvimento

Requisitos: Node.js 22.12 ou mais novo.

```
npm install
npm test           # testes
npm start          # abre a versão de desenvolvimento
npm run build:win  # gera dist/SigmaDual-win32-x64/SigmaDual.exe
```

No Windows, `INICIAR.bat` instala o necessário e abre o app.

- Endereço do jogo: `app/main.cjs` (`GAME_URL`)
- Domínios aceitos: `app/layout.cjs`
- Login automático: `app/creds.cjs`
- Ícone: `build/icon.ico` e `app/icon.png`
- Aviso de versão nova: o app consulta as releases deste repositório (`UPDATE_REPO` em `app/main.cjs`). Para lançar uma atualização: suba a versão no `package.json`, gere o build e publique uma release `vX.Y.Z` com o arquivo `Sigma-Dual-Windows-x64.zip`.

Mais detalhes em [LEIA-ME.txt](LEIA-ME.txt).
