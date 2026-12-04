# Rodada 01 — identificação de cultivares de soja

A tarefa é montar um vídeo introdutório em português brasileiro sobre como comparar CNN e ViT usando imagens de sementes. O roteiro descreve um experimento proposto. O pacote contém cinco esquemas conceituais originais, 24 trechos de legenda, uma narração sintética em português brasileiro e a mensagem de submissão reproduzível a partir dos insumos.

## Materiais congelados

| Arquivo | Uso | SHA-256 |
| --- | --- | --- |
| [insumos.zip](insumos.zip) | Pacote integral, com WAV, imagens, roteiro, briefing, prompt e manifesto | `ea8fb788e5b8361c73c9253d34687346749d9699ec5a40346b018b53d7566bae` |
| [submissao.txt](submissao.txt) | Texto a copiar integralmente nas seis sessões | `8cc0fc0e2c4a143687f7f7983d21bd49c8290b4a4f49c3d3497793e336da9fb9` |
| [referencia-visual.pdf](referencia-visual.pdf) | Anexo idêntico para as seis sessões | `b0c7d4c7d83455390fcd09a766084effe275ea0010b19e43e20e9dae3e678407` |
| Manifesto dentro do ZIP | Identificador do pacote e hashes de 11 insumos | `ff318b9cbf4e6e280e684f2d6496779a7a26d907526698b373609a488e08e492` |

Na raiz do repositório, use uma cópia limpa e execute:

```sh
unzip -n study/round-01/insumos.zip -d study/materials
npm run materials:verify
npm run prepare:submission
cmp out/submission.txt study/round-01/submissao.txt
```

O FFprobe confirmou WAV mono PCM assinado de 16 bits, 48 kHz e 120,000 s. Os 24 trechos cobrem 3.600 quadros de forma contínua. A conferência do ZIP verificou as entradas e os 11 hashes do manifesto e confirmou a igualdade entre o PDF interno e a cópia para anexar. A narração e as pausas entre frases ocupam 118,47 s, com silêncio até completar 120 s. Esses dados descrevem os insumos e precedem qualquer coleta.

## Ordem de coleta pré-definida

O primeiro par foi sorteado com `crypto.randomInt(2)` em 4 de dezembro de 2026. O resultado foi Claude Free primeiro. A ordem alterna conforme o [protocolo](../../docs/protocolo.md).

| Bloco | Primeira sessão | Segunda sessão |
| --- | --- | --- |
| 01 | Claude Free 01 | ChatGPT Free 01 |
| 02 | ChatGPT Free 02 | Claude Free 02 |
| 03 | Claude Free 03 | ChatGPT Free 03 |

Antes da coleta real, confirme os dois planos gratuitos nas respectivas interfaces e teste a aceitação de PDF em conversas separadas com o [PDF neutro](preteste.pdf), sem conteúdo da rodada. Envie a mesma instrução nas duas conversas: “Descreva a forma geométrica e sua cor. Leia o código no canto inferior direito. Responda em uma linha.” O resultado esperado é triângulo verde e código Z4M7. Registre se a interface aceitou o anexo, se identificou o conteúdo e qual plano estava ativo. Registre operador, janela de coleta, configurações de conta, interface e região no [pré-registro](../templates/registro.md). Na primeira sessão real, anexe o PDF congelado e envie `submissao.txt` integralmente. Guarde o resultado bruto no diretório da sessão, começando em `study/runs/claude-free/01/response.txt`. Aplique as regras de correção e contingência do protocolo.

O pré-teste nas interfaces Free e a coleta ainda estão pendentes.

## Origem e reprodução dos insumos

O [roteiro](roteiro.md) registra as referências acadêmicas. Os diagramas foram montados com Pillow 13.0.0, usando DejaVu Sans. A voz pt-BR vem do modelo Faber medium do Piper, versão `v1.0.0` do repositório de vozes. A ficha do modelo indica dados de treinamento CC0. Registre a procedência em qualquer redistribuição. Consulte a [ficha da voz](https://huggingface.co/rhasspy/piper-voices/blob/v1.0.0/pt/pt_BR/faber/medium/MODEL_CARD).

O script `montar.py` lê o roteiro e as linhas de `cenas.tsv`, cria os visuais e alinha os trechos à narração. Foi executado com Python 3.12.16, Piper TTS 1.9.0, ONNX Runtime 1.32.0 e FFmpeg 7.1.5. O arquivo ONNX usado tem SHA-256 `858555e3a064209c57088fe6bd70c4c3dc54d03eaa00c45d5ecaf43a33f95aa7` e sua configuração JSON tem SHA-256 `7e694de195ae3fc36dd732c445eb04fb49b649854893cb5506b978f0d50a1d6f`. A versão congelada é a que consta no ZIP, inclusive quando outra execução das ferramentas gerar bytes diferentes.

Para regenerar em uma cópia de trabalho descartável, instale `piper-tts==1.9.0`, `onnxruntime==1.32.0` e `Pillow==13.0.0`. Baixe `pt_BR-faber-medium.onnx` e a configuração `.onnx.json` do diretório do modelo e execute `python study/round-01/montar.py --model /caminho/pt_BR-faber-medium.onnx`. A montagem depende de FFmpeg no PATH e das fontes DejaVu no caminho Linux indicado no script.
