# Pacote compartilhado

Monte os arquivos no diretório `study/materials/` antes de qualquer sessão experimental. Adapte os templates em `study/templates/`.

| Arquivo | Conteúdo |
| --- | --- |
| `prompt.md` | Instrução de edição padronizada, versionada neste repositório |
| `script.md` | Roteiro acadêmico final em português brasileiro, com referência para as afirmações relevantes |
| `brief.json` | Catálogo de visuais e lista de trechos temporizados. Os extremos `startFrame` e `endFrame` são inteiros, com início inclusivo e fim exclusivo |
| `delivery.json` | Campo `url` com a URL HTTPS definitiva do arquivo compactado |
| `assets/narracao.wav` | Narração WAV PCM com 16 bits, 48 kHz e duração de 120 s |
| `assets/referencia-visual.pdf` | Referência visual pequena e legível com as mesmas figuras do pacote, identificadas pelo ID do catálogo |
| `assets/<nome>.png` ou `.jpg` | Figuras originais referenciadas no catálogo, com crédito e descrição |

Use os quadros `0` a `3599` para a linha do tempo. Os trechos cobrem toda a duração sem lacunas e terminam em `endFrame: 3600`. Para pausas na narração, use `caption: ""`. Em trechos falados, use legendas curtas com cortes que respeitem o ritmo da frase. Cada trecho contém um título editorial e um `visualId` opcional (`null` permite slide de texto). Esses mesmos campos determinam os slides do baseline. Mantenha um PDF de referência com poucos recursos e texto legível. Remova dados pessoais e verifique autorização para redistribuir as figuras e a voz.

Reserve a URL antes de congelar o pacote. Rode `npm run materials:freeze` e compacte os arquivos enumerados em `lock.json`, mais o próprio manifesto, mantendo os nomes relativos. Publique o arquivo na URL reservada e confirme que os bytes extraídos correspondem a todos os hashes do manifesto. Registre o SHA-256 do arquivo compactado e confira a URL e o hash antes de cada sessão. Guarde uma cópia dos bytes do pacote fora do repositório.

Rode `npm run prepare:submission` uma vez. Use literalmente o conteúdo de `out/submission.txt` e anexe o mesmo `assets/referencia-visual.pdf` em todas as sessões. O texto reúne o prompt, o roteiro, os intervalos da narração, o catálogo e a URL para todos os insumos, incluindo o WAV. Registre o SHA-256 tanto do texto enviado quanto do PDF. As duas ferramentas recebem a mesma representação textual do áudio e a mesma referência ao binário. A faixa congelada é aplicada diretamente pelo renderizador nas duas condições e no baseline.

Confira em sessões de pré-teste, com insumos sintéticos, se ambas as interfaces aceitam o formato visual escolhido. Preserve o mesmo canal de entrega, ordem de envio, bytes e conteúdo entre condições. Se uma interface rejeitar o PDF ou uma cota impedir o envio, siga as regras de contingência do protocolo. Se a pergunta exigir que ambas as interfaces processem diretamente o mesmo WAV, confirme esse suporte nas duas antes de iniciar a coleta.

O script de congelamento só cria um manifesto novo. Para alterar algo antes da coleta, arquive a versão anterior em outro local e congele um novo pacote completo. Uma vez iniciada a coleta, mudanças de insumo exigem uma nova rodada documentada.
