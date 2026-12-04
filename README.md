# ChatGPT Free e Claude Free na produção de vídeos acadêmicos

Infraestrutura de um estudo exploratório em Engenharia de Software sobre a produção assistida de vídeos acadêmicos. As ferramentas recebem os mesmos insumos e elaboram planos de edição em JSON. Um renderizador comum em Remotion, React e TypeScript converte os planos em vídeos de **120 segundos, 1920 × 1080 e 30 FPS**. A referência convencional usa slides estáticos, cortes diretos e a mesma narração, transcrição e biblioteca visual.

O estudo prevê três sessões independentes por ferramenta e um baseline. O protocolo, a rubrica e os formulários estão prontos para a coleta. A implementação usa insumos sintéticos nos testes de infraestrutura.

## Instalação e validação

Use Node.js **24.22.3** e npm **11.19.1**. Instale FFmpeg e FFprobe no PATH e a fonte DejaVu Sans. Em Linux, instale também as bibliotecas do [Chrome Headless Shell recomendadas pelo Remotion](https://www.remotion.dev/docs/miscellaneous/linux-dependencies). O navegador provisionado por padrão é o do Remotion. Para selecionar um binário equivalente já instalado, configure `REMOTION_BROWSER_EXECUTABLE` para os scripts de renderização.

```bash
nvm use
npm run setup
npm run setup:browser
npm run check
npm run test:render
```

`npm run setup` usa `npm ci` e o arquivo de dependências travadas. `npm run check` verifica os tipos e executa os testes. `npm run test:render` codifica trechos sintéticos temporários e os inspeciona com FFprobe. O GitHub Actions repete essas verificações. Consulte o [registro de validação](docs/validacao.md) para os resultados reais.

## Preparação da coleta

Siga o [protocolo experimental](docs/protocolo.md) e as instruções do [pacote compartilhado](docs/insumos.md). Depois de preparar e congelar os insumos, gere a única mensagem a ser usada em todas as sessões:

```bash
npm run materials:freeze
npm run materials:verify
npm run prepare:submission
```

Os [templates de coleta](study/templates/) registram execuções, incidentes e avaliações. A [rubrica](docs/rubrica.md) orienta a avaliação cega. As [pastas de sessão](study/runs/) reservam três execuções para cada ferramenta.

## Renderização após a coleta

```bash
npm run render -- baseline
npm run render -- chatgpt-free 01
npm run render -- claude-free 01
npm run validate:video -- out/baseline.mp4
```

Para cada sessão registrada, use o ID correspondente (`01`, `02` ou `03`). O script exige insumos congelados e plano válido, quando aplicável, verifica a mídia final e grava o MP4 em `out/`. O baseline pode ser produzido a partir do pacote congelado assim que os insumos reais estiverem disponíveis. `npm run studio` abre a prévia da infraestrutura no navegador.
