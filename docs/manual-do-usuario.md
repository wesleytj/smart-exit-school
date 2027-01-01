# Manual do Usuário — Smart Exit School

Guia simples, passo a passo, para qualquer pessoa da escola começar a usar o
Smart Exit School sem precisar de conhecimento técnico.

> **Para quem é este manual:** diretoria/coordenação, secretaria,
> portaria (operador de saída) e quem cuida do telão (TV).
> Se você só quer saber a rotina do dia a dia, vá direto para
> [7. Rotina diária de saída](#7-rotina-diária-de-saída).

---

## Índice

1. [O que é o Smart Exit School](#1-o-que-é-o-smart-exit-school)
2. [Quem usa o quê](#2-quem-usa-o-quê)
3. [Acesso e primeiro login](#3-acesso-e-primeiro-login)
4. [Esqueci minha senha](#4-esqueci-minha-senha)
5. [Implantação de uma escola nova (passo a passo)](#5-implantação-de-uma-escola-nova-passo-a-passo)
6. [Convidar a equipe](#6-convidar-a-equipe)
7. [Rotina diária de saída](#7-rotina-diária-de-saída)
8. [Telão (TV)](#8-telão-tv)
9. [Histórico e relatórios](#9-histórico-e-relatórios)
10. [Configurações da escola](#10-configurações-da-escola)
11. [Problemas comuns e o que fazer](#11-problemas-comuns-e-o-que-fazer)
12. [Segurança e privacidade, em linguagem simples](#12-segurança-e-privacidade-em-linguagem-simples)

---

## 1. O que é o Smart Exit School

É o sistema que organiza a **saída dos alunos** sem megafone e sem
aglomeração no portão.

Na prática funciona assim:

1. Na portaria (ou na secretaria), a pessoa responsável **chama o aluno**
   no sistema, indicando o portão de saída.
2. O nome do aluno aparece na **fila de chamadas** e no **telão**,
   com aviso sonoro e voz anunciando aluno, turma e portão.
3. Quando o aluno sai, a portaria **confirma a saída** no sistema.
4. Tudo fica registrado: quem foi chamado, para qual portão, que horas
   chamou e que horas saiu. A coordenação pode consultar isso depois
   em **Histórico e Relatórios**.

Cada escola tem seu próprio espaço no sistema: os dados de uma escola
não aparecem para outra.

## 2. Quem usa o quê

| Pessoa | O que faz no sistema |
|---|---|
| **Diretoria / coordenação** | Acompanha a saída, consulta histórico e relatórios, decide quem tem acesso |
| **Secretaria** | Cadastra alunos e turmas, importa a lista de alunos, convida a equipe |
| **Portaria / operador de saída** | Chama o aluno, acompanha a fila, confirma a saída ou cancela a chamada |
| **Telão (TV)** | Só exibe as chamadas, com som e voz. Fica aberto numa TV ou monitor no pátio/corredor |

Os perfis de acesso que o sistema reconhece ao convidar alguém são:
**Proprietário(a) / Gestor Geral**, **Secretaria Escolar** e
**Operador(a) de Portaria**.

## 3. Acesso e primeiro login

Você não cria conta sozinho: o acesso é **por convite**. A escola recebe
o endereço do sistema e cada pessoa da equipe recebe um convite por
e-mail (veja [6. Convidar a equipe](#6-convidar-a-equipe)).

**Primeiro acesso (quem recebeu convite):**

1. Abra o e-mail de convite e clique no link.
2. Na tela que abrir, crie sua senha.
3. Depois disso, entre normalmente com seu e-mail e a senha criada.

**Acesso do dia a dia:**

1. Abra o endereço do sistema no navegador. Você cai na tela de login.
2. Digite seu **e-mail** e sua **senha**.
3. Clique para entrar. Você vai para o painel da sua escola.

> Se aparecer aviso de escola inativa/suspensa, o acesso foi pausado
> pela administração do sistema. Nesse caso, fale com o suporte —
> não é erro de senha.

## 4. Esqueci minha senha

1. Na tela de login, clique em **"Esqueci minha senha"**.
2. Digite o e-mail da sua conta e envie.
3. Você recebe um e-mail com link para criar uma nova senha.
4. Abra o link, defina a nova senha e entre normalmente.

Se o e-mail não chegar em alguns minutos, confira a caixa de spam/lixo
eletrônico. Se mesmo assim não chegar, peça ajuda ao suporte.

## 5. Implantação de uma escola nova (passo a passo)

Esta é a ordem recomendada para deixar uma escola pronta para o primeiro
dia de uso. Faça nesta sequência:

### Passo 1 — Criar a instituição

Quem cria a escola no sistema é a administração do Smart Exit School
(super admin), que cadastra a instituição e convida a primeira pessoa
responsável (gestor). A partir daí, a própria escola organiza o resto
nos passos abaixo.

### Passo 2 — Ano letivo

No painel da escola, abra **Anos Letivos** e cadastre o ano atual
(ex.: 2027), deixando-o como **ano ativo**. Turmas e matrículas ficam
ligadas ao ano letivo, então este passo vem antes dos cadastros.

### Passo 3 — Níveis e turmas

Em **Configuração acadêmica**:

1. Cadastre os **níveis** da escola (ex.: Educação Infantil,
   Ensino Fundamental I, Ensino Fundamental II, Ensino Médio —
   use os nomes que a sua escola usa).
2. Cadastre as **turmas** de cada nível, com o **turno**
   (manhã, tarde, noite ou integral).

### Passo 4 — Portões de saída

Em **Gestão de Portões**, cadastre cada local físico de saída
(ex.: "Portão Principal", "Portão Lateral").

> Importante: sem pelo menos um portão cadastrado e ativo, o sistema
> **não deixa chamar aluno**. Cadastre os portões antes do primeiro dia.

### Passo 5 — Alunos (um a um ou importando a lista)

Em **Gestão de Alunos** você pode cadastrar aluno por aluno, vinculando
cada um à sua turma.

Para cadastrar muitos de uma vez, use **Importar Dados /
Importação em Lote**:

1. Monte uma planilha com duas colunas: **nome do aluno** e **turma**.
   A primeira linha pode ser o cabeçalho (ex.: `nome;turma`).
2. Salve a planilha no formato **CSV (separado por vírgulas)** —
   no Excel: *Arquivo → Salvar como → CSV*.
3. No sistema, clique na área de importação e escolha o arquivo `.csv`.
4. O sistema mostra um resumo: quantos alunos e quantas turmas novas
   foram criados. Turma que ainda não existe é criada automaticamente,
   e aluno com nome já cadastrado não é duplicado.

Exemplo de planilha:

```csv
nome;turma
Maria Silva;3º Ano A
João Santos;3º Ano A
Ana Costa;5º Ano B
```

Confira a lista importada em **Gestão de Alunos** antes do primeiro dia.

### Foto do aluno (carômetro) — planos Premium e Diamond

A foto do aluno é um recurso dos planos **Premium** e **Diamond**. No
plano **Basic**, a saída opera com nome completo, turma e portão, sem
foto. Nos planos com foto, ela aparece no painel e no telão, junto do nome completo,
para a equipe identificar sem erro. Ela é opcional: sem foto, o sistema
mostra as iniciais do nome.

- **Um a um:** em **Gestão de Alunos**, ao cadastrar ou editar o aluno,
  escolha a foto em **Foto do aluno (carômetro)** e salve. Para trocar,
  edite o aluno e escolha outra foto. Para apagar, use **Remover foto**
  na lista de alunos.
- **Em lote, pelo carômetro da escola:** em **Importar fotos do
  carômetro**, selecione todas as fotos de uma vez. O sistema casa cada
  arquivo com o aluno pela **matrícula no nome do arquivo** (ex.:
  `202600123.jpg`). Por isso, cadastre a matrícula dos alunos antes e
  nomeie os arquivos com ela. Ao final, o sistema mostra quantas fotos
  entraram e quais arquivos ficaram sem aluno correspondente ou
  duplicados.
- Formatos aceitos: **JPG, PNG ou WebP**, até **2 MB** por foto.
- As fotos ficam guardadas de forma privada, visíveis só para a equipe
  da própria escola.

### Passo 6 — Convidar a equipe

Convide secretaria e portaria (veja a seção 6) e confirme que cada
pessoa conseguiu entrar.

### Passo 7 — Testar antes do dia real

1. Abra o **telão** na TV/monitor (seção 8).
2. Faça uma chamada de teste com um aluno e confirme a saída.
3. Confira se o nome apareceu no telão, se o som/voz funcionou e se o
   registro apareceu em **Histórico e Relatórios**.

Só depois desse teste a escola está pronta para a saída de verdade.

## 6. Convidar a equipe

1. No painel, abra **Equipe & Usuários**.
2. Clique em **Convidar Membro**.
3. Informe o **e-mail** da pessoa e o **perfil** dela
   (Proprietário/Gestor, Secretaria ou Operador de Portaria).
4. Clique em **Enviar Convite por E-mail**.
5. A pessoa recebe o e-mail, clica no link e cria a própria senha.

Na mesma tela você vê quem já tem acesso ativo e quais convites ainda
aguardam confirmação. Se o convite vencer ou a pessoa perder o e-mail,
use **Reenviar**; se não deve mais entrar, use **Revogar**.

> Convide só quem realmente precisa: cada pessoa com seu próprio
> e-mail e senha. Não compartilhe senha entre funcionários.

## 7. Rotina diária de saída

Esta é a tela principal do dia a dia: **Monitor de Saída**.

### Chamar um aluno

1. Confira o **portão** selecionado (para onde o aluno deve ir).
   Sem portão selecionado, o sistema não chama.
2. Busque o aluno pelo nome no campo de busca.
3. Clique em **Chamar** ao lado do nome.
4. O aluno entra na fila de chamadas e aparece no telão, com aviso
   sonoro e voz.

### Acompanhar a fila

- A fila mostra quem já foi chamado e ainda não saiu, com turma,
  portão e horário da chamada.
- Use os filtros por **portão** e por **turma** quando a saída estiver
  movimentada, e a ordenação para organizar a visualização.
- A fila atualiza sozinha em tempo real — não precisa recarregar a página.

### Confirmar a saída

Quando o aluno passar pelo portão, clique em **Confirmar Saída** na
chamada dele. Ele sai da fila e o horário fica registrado no histórico.

### Cancelar uma chamada

Chamou errado, ou o aluno não vai sair agora? Clique em
**Cancelar chamada** e confirme na janela que aparece. O aluno volta a
ficar disponível para uma nova chamada depois, e o cancelamento fica
registrado.

### Dicas para a saída correr bem

- Deixe o Monitor de Saída aberto durante todo o horário de saída.
- Confirme a saída na hora em que o aluno passar — a fila só reflete a
  realidade se a confirmação acompanhar o portão.
- Se chamar o mesmo aluno duas vezes sem querer, o sistema evita
  chamada duplicada ativa para o mesmo aluno.

## 8. Telão (TV)

O telão é a tela grande que os alunos e professores veem no pátio,
corredor ou sala.

1. Na TV ou computador ligado à TV, abra o navegador no endereço do
   sistema seguido de **`/tv`** (ex.: `endereço-do-sistema/tv`).
2. Entre com o login da escola (o telão exige sessão da escola;
   ele não é uma página pública).
3. Deixe a tela aberta e o volume ligado.

Quando um aluno é chamado, o telão mostra a foto (planos Premium e Diamond, quando cadastrada),
o nome completo, a turma e o portão,
toca um aviso sonoro e anuncia por voz. As chamadas são anunciadas uma
de cada vez, na ordem.

> Se o som não tocar, clique uma vez na tela do telão: alguns
> navegadores só liberam o áudio depois do primeiro clique.
> Confira também o volume da TV/computador.

## 9. Histórico e relatórios

Em **Histórico e Relatórios** a coordenação consulta as saídas já
acontecidas:

- Filtre por período (hoje, ontem, últimos 7 dias, últimos 30 dias,
  mês atual ou data personalizada), por turma, por portão e por
  situação (concluída ou cancelada).
- Veja os totais do período e a lista de registros com horários de
  chamada e de saída.
- Use **Exportar CSV** para baixar a lista e abrir no Excel
  (a exportação traz até 2.000 registros por vez — se precisar de um
  período maior, exporte em partes menores).

## 10. Configurações da escola

Em **Configurações** ficam as preferências da instituição, como
**cores do sistema**, **logotipo da escola**, **idioma** e **tema
claro/escuro**. Alguns itens de personalização dependem do plano da
escola — quando um item aparece marcado como exclusivo de um plano,
ele não está liberado para a sua escola no momento.

## 11. Problemas comuns e o que fazer

| Problema | O que fazer |
|---|---|
| Não consigo entrar / senha errada | Confira e-mail e senha; use **"Esqueci minha senha"** (seção 4) |
| Convite não chegou | Confira spam/lixo eletrônico; peça para reenviarem o convite em **Equipe & Usuários** |
| Convite inválido ou expirado | Peça um novo convite (o antigo não funciona mais) |
| "Cadastre ou ative um portão antes de chamar um aluno" | Cadastre/ative um portão em **Gestão de Portões** (passo 4 da implantação) |
| "Selecione um portão antes de chamar o aluno" | Escolha o portão no Monitor de Saída antes de clicar em **Chamar** |
| Aluno não aparece na busca | Confira se ele está cadastrado e matriculado no ano letivo ativo, em **Gestão de Alunos** |
| "Este aluno não tem matrícula válida para chamada" | Vincule o aluno a uma turma do ano letivo ativo |
| Telão sem som | Clique uma vez na tela do telão e confira o volume (seção 8) |
| Telão ou fila desatualizados | Confira a internet do local; a fila atualiza sozinha quando a conexão volta. Se persistir, recarregue a página |
| Importação não trouxe alunos | Confira se o arquivo é `.csv`, com nome na primeira coluna e turma na segunda (seção 5, passo 5) |
| Aviso de escola inativa/suspensa | Fale com o suporte; é uma pausa administrativa, não erro seu |

Se nada disso resolver, anote **o que você estava fazendo**, **o que
apareceu na tela** (uma foto da tela ajuda muito) e **que horas foi**,
e envie ao suporte.

## 12. Segurança e privacidade, em linguagem simples

- **Cada escola vê só os próprios dados.** Alunos, turmas e chamadas de
  uma escola não aparecem para outra escola.
- **Cada pessoa entra com seu próprio e-mail e senha.** Não compartilhe
  senha e não deixe o painel aberto em computador de uso comum.
- **O telão também exige login da escola.** Ele não é um link público.
- **Convites são pessoais e têm prazo.** Quem não deve mais acessar,
  deve ser removido/revogado em **Equipe & Usuários**.
- **Suporte técnico:** quando a equipe do Smart Exit School precisa
  ajudar olhando a tela como um usuário da escola, esse acesso é
  temporário, aparece um aviso visível na tela durante o atendimento e
  fica registrado para auditoria.
- **Dados dos alunos** são usados para organizar a saída e gerar o
  histórico da própria escola. Pedidos sobre dados (correção, cópia ou
  exclusão) devem ser feitos pela escola ao suporte.

---

*Este manual descreve somente o que o sistema faz hoje. Se algum passo
não bater com a sua tela, avise o suporte — pode ser diferença de plano
ou uma atualização recente.*
