export const LEGAL_PAGES = {
  termos: {
    path: '/termos',
    title: 'Termos de Uso',
    intro:
      'Estes Termos regulam o uso do Smart Exit School, sistema de organização e chamada de alunos no processo de saída escolar, fornecido por [PREENCHER: nome completo ou razão social], [PREENCHER: CPF ou CNPJ], com endereço em [PREENCHER: endereço completo].',
    sections: [
      {
        heading: 'O que o sistema faz',
        paragraphs: [
          'O Smart Exit School permite cadastrar estrutura acadêmica, turmas, alunos, portões e usuários autorizados; chamar alunos para saída; acompanhar a fila em painel e tela de TV; concluir ou cancelar chamadas; e consultar histórico e relatórios.',
        ],
      },
      {
        heading: 'O que o sistema não faz',
        paragraphs: [
          'O sistema não cadastra nem verifica responsáveis ou pessoas autorizadas a retirar alunos, não confere documentos e não decide se um aluno pode ser entregue a determinada pessoa. A escola continua responsável pelo procedimento humano de identificação, autorização e entrega do aluno na portaria.',
        ],
      },
      {
        heading: 'Conta e acesso',
        bullets: [
          'Cada funcionário deve usar sua própria conta e proteger sua senha.',
          'A escola deve convidar apenas pessoas autorizadas, atribuir o papel adequado, revisar acessos e desativar contas sem vínculo.',
          'Em computador compartilhado, encerre a sessão ao terminar.',
          'A tela de TV exibe nome completo do aluno, turma e portão, para identificação sem erro na saída; a escola deve instalá-la em local adequado, voltada à comunidade escolar.',
        ],
      },
      {
        heading: 'Dados inseridos pela escola',
        paragraphs: [
          'A escola é responsável pela exatidão, atualização e licitude dos dados que insere ou importa, incluindo informar famílias e funcionários. Deve inserir somente o necessário e não incluir CPF, RG, dados de saúde, biometria ou endereço residencial de aluno sem funcionalidade específica e acordo escrito.',
          'Arquivos CSV, impressões e cópias exportadas ficam sob guarda da escola após a geração.',
        ],
      },
      {
        heading: 'Uso aceitável',
        bullets: [
          'Não acessar dados de outra escola nem contornar controles de acesso.',
          'Não compartilhar credenciais nem usar a conta de outra pessoa.',
          'Não inserir código malicioso, sobrecarregar o serviço ou interferir em sua operação.',
          'Não usar o sistema para publicidade direcionada a alunos, perfilamento ou vigilância fora da finalidade contratada.',
        ],
      },
      {
        heading: 'Piloto, planos e pagamento',
        paragraphs: [
          'Piloto, preço, pagamento, prazo, renovação, cancelamento e suporte serão definidos na proposta ou contrato da escola: [PREENCHER: condições comerciais ou referência ao contrato].',
        ],
      },
      {
        heading: 'Disponibilidade e contingência',
        paragraphs: [
          'Buscamos manter o serviço disponível e seguro, mas, salvo SLA expresso em contrato, não garantimos disponibilidade ininterrupta. A escola deve manter procedimento manual de contingência para a saída dos alunos.',
          'Canal e horário de suporte: [PREENCHER: e-mail/canal e horário].',
        ],
      },
      {
        heading: 'Privacidade',
        paragraphs: [
          'Em regra, a escola é controladora dos dados de alunos e funcionários e o Smart Exit School é operador quando trata esses dados para prestar o serviço, conforme a LGPD, a Política de Privacidade e o anexo de tratamento de dados firmado com a escola.',
        ],
      },
      {
        heading: 'Encerramento e exportação',
        paragraphs: [
          'Ao término do contrato, a escola poderá solicitar exportação dos dados em formato aberto dentro do prazo contratual. Depois da janela de exportação, os dados serão excluídos ou anonimizados, ressalvadas retenções legais e registros de auditoria ou incidente identificados.',
        ],
      },
      {
        heading: 'Responsabilidade, lei e foro',
        paragraphs: [
          'Cada parte responde pelos danos que causar por descumprimento dos Termos, do contrato ou da lei. Limites e indenizações: [PREENCHER: cláusula aprovada em revisão jurídica].',
          'Estes Termos são regidos pela lei brasileira. Foro: [PREENCHER: comarca/cidade e estado], ressalvadas regras legais de competência.',
        ],
      },
      {
        heading: 'Contato',
        paragraphs: [
          'Dúvidas sobre estes Termos: [PREENCHER: e-mail de contato]. Privacidade: [PREENCHER: e-mail do encarregado/canal de privacidade].',
        ],
      },
    ],
  },
  privacidade: {
    path: '/privacidade',
    title: 'Política de Privacidade',
    intro:
      'Esta Política explica quais dados pessoais o Smart Exit School trata, para quê, com quem compartilha, por quanto tempo guarda e como exercer direitos previstos na LGPD. Fornecedor: [PREENCHER: nome completo ou razão social], [PREENCHER: CPF ou CNPJ], [PREENCHER: endereço]. Contato de privacidade/encarregado: [PREENCHER: nome ou função e e-mail].',
    sections: [
      {
        heading: 'Quem decide sobre os dados',
        paragraphs: [
          'Na rotina escolar, a escola é a controladora: decide quais alunos e funcionários são cadastrados, quem acessa e como funciona a saída. O Smart Exit School é operador quando guarda e processa esses dados apenas para prestar o serviço contratado.',
          'Se você é aluno, mãe, pai ou responsável, o canal principal para pedidos sobre dados do aluno é a própria escola. Se procurar o Smart Exit School, encaminharemos o pedido à escola quando ela for a controladora.',
        ],
      },
      {
        heading: 'Dados de alunos',
        bullets: [
          'Nome completo, turma, nível, turno e ano letivo.',
          'Identificador ou matrícula escolar, se a escola optar por informar.',
          'Portão, status da chamada e horários de chamada, conclusão ou cancelamento.',
        ],
        paragraphs: [
          'Não pedimos data de nascimento, foto, CPF, RG, endereço, dados de saúde ou biometria do aluno para a chamada de saída. A TV da escola mostra nome completo, turma e portão durante a chamada, para que aluno e equipe identifiquem a chamada sem erro.',
        ],
      },
      {
        heading: 'Dados de funcionários e suporte',
        bullets: [
          'Nome, e-mail, telefone e foto de perfil quando informados.',
          'Escola, papel de acesso, status da conta, convites e registros de login e segurança.',
          'Senha protegida por hash no serviço de autenticação.',
          'Em suporte autorizado, registro de quem acessou, escola/usuário acessado, motivo, início, fim, IP e navegador/dispositivo.',
        ],
      },
      {
        heading: 'Finalidades e base legal',
        paragraphs: [
          'Usamos os dados para login e controle de acesso, cadastro de turmas e alunos, chamada de saída, painel/TV, histórico e relatórios, convites e recuperação de senha, suporte, segurança, contrato e obrigações legais.',
          'A escola define e documenta a base legal, observando o melhor interesse de crianças e adolescentes. Conforme o caso, pode envolver contrato educacional, obrigação legal, proteção da vida, legítimo interesse de segurança ou consentimento específico do responsável quando a LGPD exigir.',
          'Não vendemos dados, não usamos dados de alunos para publicidade ou perfilamento comercial e não treinamos modelos de inteligência artificial com esses dados.',
        ],
      },
      {
        heading: 'Compartilhamento',
        bullets: [
          'Supabase: banco de dados, autenticação, sincronização em tempo real e backend.',
          'Vercel: hospedagem e entrega da aplicação web e logs técnicos.',
          'Brevo: envio de e-mails de convite e mensagens transacionais.',
        ],
        paragraphs: [
          'Também podemos compartilhar por ordem legal ou requisição de autoridade competente, no limite exigido. Relatórios exportados ou impressos pela escola ficam sob guarda dela.',
        ],
      },
      {
        heading: 'Transferência internacional',
        paragraphs: [
          'Alguns fornecedores podem processar dados fora do Brasil. Antes do uso com dados reais, o contrato com a escola deve identificar subprocessadores, países/regiões e o mecanismo de transferência internacional exigido pela LGPD. [PREENCHER: países/regiões confirmados e mecanismo de cada subprocessador.]',
        ],
      },
      {
        heading: 'Cookies e armazenamento local',
        paragraphs: [
          'Não usamos cookies de publicidade nem analytics comportamental nesta versão. Usamos armazenamento local essencial para sessão de login, escola selecionada, filtros da fila e preferência de tema. Em computador compartilhado, encerre a sessão e bloqueie a tela.',
        ],
      },
      {
        heading: 'Retenção',
        paragraphs: [
          'Os prazos abaixo foram aprovados por Wesley em 2027-01-01, pendentes apenas de revisão jurídica.',
        ],
        bullets: [
          'Cadastro de aluno/turma: vínculo/ano letivo e até 12 meses após encerramento do vínculo ou contrato.',
          'Histórico de saídas: arquivo por 2 anos do evento, depois exclusão ou anonimização.',
          'Convites encerrados: até 12 meses após o status final.',
          'Conta desativada: até 12 meses, salvo registros de segurança/auditoria.',
          'Suporte, incidentes e pedidos de titulares: 5 anos.',
          'Backups: eliminação no ciclo contratado, em até 30 dias após a exclusão principal.',
        ],
      },
      {
        heading: 'Segurança',
        paragraphs: [
          'Adotamos isolamento por escola, controle de acesso, convites com token protegido e validade, registro de suporte e princípio do menor acesso. A escola também deve proteger contas, revisar acessos, posicionar a TV com cuidado e guardar exportações com segurança.',
        ],
      },
      {
        heading: 'Seus direitos',
        paragraphs: [
          'O titular ou responsável legal pode pedir confirmação e acesso, correção, anonimização, bloqueio ou eliminação de dados desnecessários/excessivos ou irregulares, portabilidade quando aplicável, eliminação de dados tratados com consentimento nas hipóteses legais, informação sobre compartilhamentos e revogação de consentimento quando ele for a base do tratamento.',
          'Para dados de aluno, procure primeiro a escola. Para dados em que o Smart Exit School é controlador, escreva para [PREENCHER: e-mail de privacidade]. Podemos confirmar identidade e vínculo com o mínimo de informações necessário.',
        ],
      },
      {
        heading: 'Crianças e adolescentes',
        paragraphs: [
          'Tratamos dados de crianças e adolescentes somente para a rotina escolar contratada e em seu melhor interesse. A escola deve informar as famílias em linguagem simples e, quando a LGPD exigir, obter consentimento específico e em destaque de pai, mãe ou responsável legal.',
        ],
      },
      {
        heading: 'Contato',
        paragraphs: [
          'Privacidade/encarregado: [PREENCHER: nome ou função e e-mail]. Você também pode procurar a Autoridade Nacional de Proteção de Dados (ANPD) pelos canais oficiais.',
        ],
      },
    ],
  },
};

export function getLegalPage(slug) {
  return LEGAL_PAGES[slug] || null;
}
