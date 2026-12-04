# Como comparar CNN e ViT na identificação de cultivares de soja?

**Público:** estudantes de pós-graduação em Computação e áreas afins.  
**Objetivo:** explicar o desenho de um experimento de visão computacional.  
**Situação:** proposta metodológica, anterior a treinamento e avaliação.

## Narração

1. É possível identificar uma cultivar de soja apenas pela imagem da semente? A pergunta interessa à visão computacional aplicada à agricultura. Aqui, vamos desenhar um experimento para comparar duas famílias de modelos sob condições equivalentes.
2. A entrada é a imagem de uma semente individual. A saída esperada é o rótulo da cultivar. Para treinar e avaliar, cada foto precisa de um rótulo confiável e, se possível, de um identificador da semente e do lote.
3. O primeiro modelo é uma rede neural convolucional, ou Cê Ene Ene. Ela aprende filtros que extraem padrões visuais. O segundo é um transformador visual, ou Vit, que divide a imagem em regiões e usa atenção para relacioná-las.
4. A primeira decisão é separar treino, validação e teste. Imagens da mesma semente devem ficar na mesma partição. Se o objetivo for generalizar para lotes inéditos, e houver metadados suficientes, a separação também deve ser feita por lote.
5. Os dois modelos devem usar as mesmas partições e regras de avaliação. Registre a resolução, o pré-treinamento e o orçamento de ajuste. Use a validação para escolher configurações e preserve o teste para a avaliação final.
6. A métrica principal proposta é o F um macro. Ela calcula a média do F um entre as cultivares com peso igual. A matriz de confusão complementa a análise e mostra quais cultivares o modelo mais confunde.
7. Se houver vários treinamentos com sementes aleatórias diferentes, apresente a variação das métricas. Registre ainda o tempo de treinamento e as condições de execução, porque diferenças de custo podem pesar na escolha de um modelo.
8. O primeiro passo prático é conferir a origem das imagens, os rótulos e os identificadores de grupo. Só depois faz sentido treinar e comparar os modelos. Até lá, a classificação por imagem é uma hipótese a avaliar.

## Referências de apoio

- Dosovitskiy, A. et al. *An Image is Worth 16x16 Words: Transformers for Image Recognition at Scale*. ICLR, 2021. https://doi.org/10.48550/arXiv.2010.11929
- scikit-learn. *StratifiedGroupKFold*. https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.StratifiedGroupKFold.html
- scikit-learn. *f1_score*. https://scikit-learn.org/stable/modules/generated/sklearn.metrics.f1_score.html

As figuras apresentam conceitos e etapas do método. Nenhuma figura utiliza fotos de um dataset, mede acurácia ou indica superioridade de uma arquitetura.
