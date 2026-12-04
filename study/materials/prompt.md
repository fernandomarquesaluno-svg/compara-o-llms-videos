Crie um plano de edição para um vídeo acadêmico em português brasileiro, usando somente o roteiro, a transcrição com marcações de quadro e os recursos visuais compartilhados abaixo e na referência visual anexada. O vídeo terá 120 segundos, 1920 × 1080 e 30 FPS. A narração e as legendas temporizadas serão aplicadas automaticamente a partir do pacote compartilhado. Use os intervalos da transcrição para sincronizar o conteúdo visual com a narração.

Responda somente com um objeto JSON com a chave `scenes`. Cada item deve conter exatamente:

- `startFrame` e `endFrame`, números inteiros. O início é inclusivo e o fim exclusivo. Cubra do quadro 0 até o limite exclusivo 3600, em ordem, sem sobreposições ou lacunas.
- `title`, título de até 90 caracteres, e `body`, texto complementar de até 180 caracteres (pode ser vazio).
- `visualId`, um ID do catálogo ou `null`.
- `layout`, um dos valores `texto`, `lateral` ou `destaque`. Use `texto` com `null`. Use os outros dois com um ID válido. `lateral` posiciona a imagem ao lado do texto. `destaque` centraliza a imagem abaixo do texto.
- `motion`, um dos valores `corte`, `fade` ou `deslize`. `fade` aumenta a opacidade e `deslize` desloca o conteúdo no início da cena.

Priorize a fidelidade acadêmica, a legibilidade e a correspondência entre cenas e narração. Preserve números, relações e ressalvas do roteiro. Use somente o material entregue. Entregue JSON puro, sem cercas Markdown ou comentários.
