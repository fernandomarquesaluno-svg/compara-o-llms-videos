# Rubrica de avaliação cega

Use pelo menos dois avaliadores independentes sem acesso às condições. Uma pessoa que não avalia atribui códigos aleatórios opacos aos vídeos aprovados tecnicamente (incluindo o baseline), guarda a chave em `study/private/` e distribui cópias com nomes neutros. Verifique que título do arquivo, metadados, créditos e marcas não revelem a condição. Se houver metadados de procedência, remova-os das cópias cegas sem recodificar as faixas e confira-as com FFprobe. Preserve os originais e seus hashes. Sorteie a ordem por avaliador, registre a semente e abra a chave somente depois de congelar as avaliações.

Forneça o roteiro acadêmico de referência, as instruções desta rubrica e as mesmas condições de reprodução, com som ligado e resolução integral. Cada avaliador assiste ao vídeo completo e pode revisitar trechos para justificar notas. Registre notas e marcações de tempo individualmente em `study/templates/avaliacoes.csv`, sem discussão entre avaliadores. Após a avaliação de cada vídeo, registre opcionalmente a condição presumida, ou `incerta`, como indício de quebra de cegamento.

| Critério | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- |
| Fidelidade acadêmica | Erro central ou conteúdo incompatível com a fonte | Erros ou omissões que alteram a interpretação | Ideia central preservada com lacunas secundárias | Conteúdo fiel com simplificação pontual | Afirmações, relações e ressalvas relevantes preservadas |
| Clareza expositiva | Difícil identificar a sequência de ideias | Sequência fragmentada e mensagens ambíguas | Argumento acompanhável com trechos pouco claros | Sequência coerente, com poucas passagens abruptas | Sequência e ênfases ajudam a compreender todo o argumento |
| Sincronia audiovisual | A maior parte das cenas diverge da narração | Desencontros frequentes entre tela e fala | Alinhamento geral com alguns atrasos ou antecipações perceptíveis | Cenas acompanham a fala com desencontros pontuais | Mudanças e ênfases acompanham consistentemente a fala |
| Legibilidade | Informação essencial ilegível | Problemas frequentes de contraste, densidade ou tempo de leitura | Leitura possível com esforço em alguns trechos | Leitura confortável com problemas pontuais | Hierarquia, contraste e exposição tornam a leitura consistente |
| Uso dos visuais | Visuais ausentes quando indispensáveis ou induzem erro | Visuais frequentemente decorativos ou pouco pertinentes | Visuais suficientes para acompanhar a mensagem | Visuais pertinentes e ligados às ideias principais | Seleção e posicionamento dos visuais esclarecem as ideias nos momentos adequados |

Aplique a mesma escala ao baseline. Avalie a sincronia pelo alinhamento entre cena e fala, pois a narração e as legendas são comuns. Uma falha de geração ou renderização é registrada na coleta técnica, sem receber uma nota visual. Para a agregação e os denominadores, siga o [protocolo](protocolo.md).
