# Protocolo experimental

## Objetivo e desenho

Para um roteiro acadêmico em português brasileiro, como variam a qualidade do vídeo e o esforço de produção quando ChatGPT Free e Claude Free elaboram o plano de edição com os mesmos insumos e um renderizador comum? O estudo compara os produtos web disponíveis durante a janela observada. A unidade experimental é uma conversa nova que gera um plano de edição, com três conversas por condição. Um baseline convencional fornece uma referência descritiva.

A edição varia nas escolhas de segmentação, conteúdo em tela, visuais, layouts e transições. O áudio, a transcrição temporizada, a biblioteca visual, a fonte, o renderizador e as especificações técnicas são fixos nas três condições. A qualidade é aferida pela rubrica cega. A viabilidade é aferida pela proporção de planos válidos e de vídeos efetivamente renderizados, tempos e intervenções. Pré-registre o tema, o protocolo e o pacote de insumos antes de coletar dados, usando `study/templates/registro.md`.

## Execução

1. Defina a janela e fixe um commit da infraestrutura. Faça a checagem de entrega com insumos sintéticos e prepare os insumos reais de acordo com [Pacote compartilhado](insumos.md). Gere uma única submissão com `npm run prepare:submission` e verifique os hashes do pacote, do PDF e da mensagem antes de cada envio.
2. Faça três blocos cronológicos com uma sessão de cada ferramenta por bloco. Sorteie a ferramenta que abre o primeiro bloco, inverta a ordem no segundo e repita a ordem do primeiro no terceiro. Registre o sorteio e a ordem completa antes de iniciar. Programe os pares para janelas próximas e realize as sessões com o mesmo operador, computador, navegador, conexão e região.
3. Use contas Free, modo padrão da interface web e uma conversa nova por sessão, fora de projetos e com memória, histórico de referência e instruções personalizadas desativados quando a interface oferecer esses controles. Remova anexos e contextos anteriores. Desative busca, conectores e recursos extras quando houver controle. Registre opções indisponíveis ou acionadas automaticamente, o rótulo do modelo exibido antes e depois, e a data/hora com fuso. Registre como `não exibido` quando o modelo não for informado.
4. Anexe o PDF comum e envie o mesmo texto em uma mensagem. Guarde a resposta bruta antes de extrair o JSON. Permita somente remover uma cerca Markdown externa e espaços nas extremidades, sem editar o conteúdo. Registre a remoção como uma intervenção. Se o primeiro plano violar o contrato ou falhar no renderizador por defeito atribuível ao plano, envie no máximo uma vez, na mesma sessão e sem detalhes personalizados, a mensagem fixa: “Reenvie um único objeto JSON válido conforme todos os campos e restrições do pedido original.” Registre a primeira tentativa e o resultado final. Abstenha-se de regenerar, escolher entre respostas ou corrigir manualmente a edição. Um segundo defeito encerra aquela sessão como falha.
5. Se a cota bloquear a submissão antes do envio, espere a janela informada e retome a sessão planejada em conversa limpa, sem usar outro plano ou conta. Registre o bloqueio, a espera e a mudança de ordem. Encerre como `bloqueada` se o prazo pré-registrado terminar. Após o envio, respostas truncadas ou bloqueadas contam como tentativas. Se o PDF não for aceito por uma das interfaces no pré-teste, replaneje o formato comum e recongele para ambas antes da coleta. Durante a coleta, preserve os insumos e registre a sessão como bloqueada se a incompatibilidade persistir. Registre quedas locais de infraestrutura e permita uma repetição do mesmo render com o mesmo JSON após a recuperação, sem nova geração.
6. Renderize os planos válidos com o commit fixado e guarde o log do FFprobe, o SHA-256 do MP4 e as versões do ambiente. Crie o baseline com `npm run render -- baseline`, sem intervenção generativa. Ele usa um slide estático por trecho do briefing, com título e visual indicado pelo operador antes das sessões, e mantém o áudio e as legendas comuns.
7. Entregue os MP4 válidos aos avaliadores depois de aplicar o [procedimento de cegamento](rubrica.md). Arquive os dados brutos, o pré-registro e as trilhas de execução em local de acesso restrito. Publique apenas os dados permitidos, após remover contas, credenciais e dados pessoais.

## Coleta e análise

| Medida | Definição |
| --- | --- |
| Tempo de resposta | Segundos entre enviar e concluir a resposta. Some as esperas da rodada de correção quando houver e registre a primeira tentativa nos incidentes |
| Tempo manual | Segundos de trabalho ativo do operador na sessão, da preparação de envio à exportação validada. Exclua espera do modelo, renderização e espera por cota |
| Tempo de render | Segundos decorridos da chamada de render até o encerramento do comando, incluindo verificação técnica. Se houver repetição por infraestrutura, registre cada duração e a soma |
| Espera por cota | Segundos de espera entre o bloqueio e a retomada ou encerramento da sessão |
| Intervenções | Contagem de ações excepcionais, incluindo extração de cerca, envio de correção e repetição do render. Descreva cada ação na planilha de incidentes |
| Validade técnica | Registre separadamente JSON válido na primeira resposta e MP4 final válido. O MP4 deve conter H.264 em 1920 × 1080, 30 FPS, 3600 quadros, 120 s e áudio AAC |
| Qualidade percebida | Cinco notas ordinais de 1 a 5 por vídeo e avaliador, com justificativa e ordem de exibição |

Preencha `execucoes.csv` e `incidentes.csv` sem substituir falha ou ausência por zero. Use `concluída`, `falha` ou `bloqueada` como estado final. Para cada ferramenta, reporte os denominadores das três sessões planejadas, o número de planos válidos na primeira tentativa e o número de vídeos aprovados tecnicamente. Descreva as falhas mesmo quando não houver vídeo para avaliar. Para tempos e intervenções, apresente valores individuais e mediana com mínimo e máximo, informando os casos incluídos. No baseline, marque os campos de modelo como não se aplica e registre o tempo manual de preparação específica e o de render.

Reporte por critério a mediana das notas entre avaliadores para cada vídeo. Calcule a pontuação global do vídeo como a média das cinco medianas, com pesos iguais e apenas avaliações completas. Apresente as notas individuais e a dispersão entre avaliadores junto da síntese por ferramenta, com o baseline visível como referência única. Faça apenas análise descritiva exploratória. A amostra, o tema único e a seleção por renderização bem-sucedida restringem comparações e generalizações.

## Limitações e ameaças à validade

| Dimensão | Ameaça e tratamento |
| --- | --- |
| Construto | Avalia-se a edição planejada pelas interfaces Free sob uma implementação comum. O catálogo restrito, as transições predefinidas e a narração fixa limitam as diferenças observáveis e impedem atribuir fluência de voz ou qualidade de síntese aos produtos |
| Interna | Variação de modelo, fallback, personalização, carga do serviço, efeitos de ordem e aprendizado do operador podem afetar a diferença observada. Use sessões limpas, blocos alternados, instrução fixa e registro de mudanças |
| Externa | Um único idioma, roteiro, operador e janela de coleta reduzem a transferência para outras tarefas e contas. Documente precisamente o contexto |
| Conclusão | Três sessões por ferramenta e uma referência única dão pouca informação sobre variabilidade. A qualidade é observada apenas nos vídeos válidos. Reporte viabilidade e qualidade em conjunto, com os respectivos denominadores |
| Medição | Preferência estética e reconhecimento do estilo do baseline podem romper o cegamento. Padronize reprodução, use avaliadores independentes e registre as condições presumidas |
| Baseline | O ritmo é definido pelos trechos e pelo briefing manual congelado. Sua qualidade depende dessas decisões editoriais e um único baseline não mede a variância da edição humana |

O ChatGPT Free tem limites de uso e anexos e pode mudar o modelo disponível. O Claude Free oferece uso limitado e pode restringir a extensão das sessões em função do uso. Limites, funcionalidades, regiões e modelos mudam ao longo do tempo. Registre as condições efetivamente observadas e as mensagens da interface, sem tratar números divulgados como cotas garantidas. A documentação de anexos do Claude lista imagens e documentos e não lista WAV. Por isso, o WAV comum é referenciado às duas ferramentas e usado localmente, com a mesma transcrição temporizada no contexto. As características dos planos são parte do tratamento e não autorizam trocar para API ou plano pago durante a avaliação.

- OpenAI, [Perguntas frequentes sobre o ChatGPT Free](https://help.openai.com/pt-br/articles/9275245-chatgpt-free-tier-faq) e [limites de arquivos e áudio](https://help.openai.com/en/articles/8555545-uploading-files-and-audio-to-chatgpt).
- Anthropic, [planos do Claude](https://claude.com/pricing) e [formatos de arquivo aceitos](https://support.claude.com/pt/articles/8241126-carregar-arquivos-para-o-claude).
