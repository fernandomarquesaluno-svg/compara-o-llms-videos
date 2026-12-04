# Validação da infraestrutura

Execução local em 4 de dezembro de 2026. Ambiente Debian 13 (x86-64), Node 24.22.3, npm 11.19.1, Remotion 4.0.548, Chromium Headless Shell 158.0.8127.2, FFprobe 7.1.5 e DejaVu Sans.

| Verificação | Resultado observado |
| --- | --- |
| `npm run setup` | Instalação limpa concluída com 246 pacotes a partir do lockfile |
| `npm run check` | TypeScript sem erros e 10 de 10 testes aprovados |
| `npm run test:render` | Dois clipes sintéticos renderizados e verificados pelo FFprobe, um pelo caminho do baseline e outro pelo caminho do plano validado |

Nos dois clipes, o FFprobe registrou vídeo H.264 de 1920 × 1080 a 30 FPS, 12 quadros e 0,400 s de faixa de vídeo. A faixa AAC e o contêiner mediram 0,405 s. A diferença de 0,005 s ficou dentro da tolerância de um quadro usada para a faixa de áudio e o contêiner. O teste também verificou a faixa WAV de 120 s usada como insumo sintético. Os clipes temporários foram removidos pelo teste.

O download automático do navegador expirou no ambiente local. O teste usou o mesmo Headless Shell baixado pelo URL oficial e selecionado com `REMOTION_BROWSER_EXECUTABLE`. O ambiente também bloqueou a enumeração de interfaces de rede do Node. A execução local usou uma adaptação temporária fora do repositório para informar a interface de loopback que o Remotion usa. O fluxo do GitHub Actions usa o navegador provisionado pelo Remotion e o comportamento padrão do Node.

O teste de integração renderiza somente os primeiros 12 quadros de duas composições sintéticas cuja duração declarada é 3.600 quadros. A renderização completa dos vídeos do estudo ocorrerá após a preparação dos insumos e a coleta. Essas verificações não geram medidas comparativas de ChatGPT Free, Claude Free ou baseline.
