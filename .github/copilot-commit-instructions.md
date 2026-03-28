# Instruções para geração de mensagens de commit

Quando for gerar uma mensagem de commit, siga sempre as diretrizes abaixo:

- Escreva a mensagem em **português**.
- Use termos em **inglês** apenas quando forem comuns no contexto técnico (ex: commit, build, test, tenant).
- A mensagem deve ser escrita no **imperativo**, como uma ordem (ex: "adiciona X", "corrige Y").
- A mensagem deve ter menos de 100 caracteres

## Prefixos

- **`feat`**: Adicionar algo novo.
  _(Exemplo: feat: adiciona formulário de contato)_

- **`fix`**: Corrigir um bug.
  _(Exemplo: fix: corrige envio duplicado do formulário)_

- **`refactor`**: Melhorar o código sem mudar sua função.
  _(Exemplo: refactor: simplifica lógica do componente de busca)_

- **`style`**: Apenas formatação (espaços, ponto e vírgula, etc.).
  _(Exemplo: style: ajusta indentação dos arquivos de serviço)_

- **`docs`**: Mudar a documentação.
  _(Exemplo: docs: atualiza o README com novas instruções)_

- **`test`**: Adicionar ou corrigir testes.
  _(Exemplo: test: cria teste para a função de cálculo)_

- **`chore`**: Tarefas de manutenção (atualizar bibliotecas, etc.).
  _(Exemplo: chore: atualiza a versão do React)_

- **`perf`**: Melhorar o desempenho.
  _(Exemplo: perf: otimiza o carregamento da página inicial)_

- **`ci`**: Ajustes no pipeline de integração contínua.
  _(Exemplo: ci: corrige erro no script de deploy)_

- **`build`**: Mudanças no processo de build.
  _(Exemplo: build: ajusta configurações do Webpack)_

- **`revert`**: Desfazer um commit anterior.
  _(Exemplo: revert: reverte a última alteração no login)_

## Regras adicionais

- Se a mudança não se encaixar em nenhuma categoria, use `chore:` como prefixo padrão.
- Evite mensagens genéricas como "atualização", "ajustes", "melhorias".

## Exemplo de commit válido - O que deve ser feito

- feat: adiciona suporte a múltiplos arquivos por upload
- feat: users adiciona sistema de MFA
- fix: releases corrige cálculo de summary quando não há cliques
- refactor: utils simplifica parse de parâmetros de deep link
- perf: bots reduz latência ao enviar eventos para o FB
- docs: readme documenta variáveis de ambiente necessárias
- chore: deps atualiza firebase-admin para ^12.6.0
- ci: adiciona job de lint e testes no pull_request
- revert: revert "feat: links adiciona rastreamento de cliques por release-id"

## Exemplo de commit inválido - O que não pode ser feito

#### Errado

- feat(profile): adiciona suporte para gerenciamento de inquilinos pendentes e aceitos

#### Correto

- feat: profile adiciona suporte para gerenciamento de tenants pendentes e aceitos

## Heurística para sugerir commits a partir de diffs:

- Infira o scope pelo diretório/arquivo mais impactado.
- Gere um subject específico, descrevendo a mudança principal de forma observável.
- Alterações em contratos públicos (tipos, endpoints, schemas): considerar ! e detalhar no body.
