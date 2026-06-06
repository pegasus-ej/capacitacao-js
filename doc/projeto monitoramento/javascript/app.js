/**
 * app.js
 * Arquivo principal da aplicação. Gerencia o estado, lógica de negócio
 * e atualização automática dos projetos.
 */

// ============================================================================
// VARIÁVEIS GLOBAIS
// ============================================================================

let projetos = []; // Array de objetos Projeto
let notificacoes = []; // Array de notificações do sistema
let intervaloAtualizacao = null; // Referência ao setInterval

// Configurações
const CONFIG = {
  intervalo: 3000, // Intervalo de atualização em ms (3 segundos)
  incrementoProgresso: 5, // Incremento de progresso por atualização (%)
  chanceAtualizacao: 0.6, // Chance de um projeto ser atualizado (60%)
};

// ============================================================================
// INICIALIZAÇÃO
// ============================================================================

/**
 * Inicializa a aplicação carregando projetos da API.
 * Configura o sistema de atualização automática.
 */
async function iniciarAplicacao() {
  try {
    console.log("🚀 Iniciando aplicação...");

    // Carrega projetos da API
    projetos = await buscarProjetos();

    if (projetos.length === 0) {
      adicionarNotificacao(
        "Nenhum projeto encontrado",
        "info",
        5000
      );
      return;
    }

    // Renderiza projetos iniciais
    renderizarProjetos(projetos);
    renderizarNotificacoes();
    atualizarEstatisticas();

    // Inicia o sistema de atualização automática
    iniciarAtualizacaoAutomatica();

    console.log("✅ Aplicação iniciada com sucesso");

  } catch (erro) {
    console.error("❌ Erro ao iniciar aplicação:", erro);
    adicionarNotificacao(
      "Erro ao carregar projetos. Verifique sua conexão.",
      "erro",
      5000
    );
  }
}

// ============================================================================
// ATUALIZAÇÃO AUTOMÁTICA DE PROGRESSO
// ============================================================================

/**
 * Inicia o sistema de atualização automática dos projetos.
 * A cada intervalo, seleciona projetos aleatoriamente e aumenta seu progresso.
 */
function iniciarAtualizacaoAutomatica() {
  intervaloAtualizacao = setInterval(() => {
    projetos.forEach(projeto => {
      // Pula se projeto já está concluído
      if (projeto.concluido) return;

      // Aleatoriamente decide se vai atualizar este projeto
      if (Math.random() < CONFIG.chanceAtualizacao) {
        // Atualiza o progresso
        const incrementoAleatorio = Math.floor(
          Math.random() * CONFIG.incrementoProgresso
        ) + 1;
        projeto.atualizarProgresso(incrementoAleatorio);

        // Verifica se o projeto foi concluído
        if (projeto.concluido && !projeto.notificadoConcluido) {
          notificarConclusao(projeto);
        }
      }

      // Verifica se o projeto entrou em risco
      projeto.verificarRisco();
      if (projeto.emRisco && !projeto.notificadoEmRisco) {
        notificarRisco(projeto);
      }
    });

    // Renderiza a atualização na interface
    renderizarProjetos(projetos);
    atualizarEstatisticas();
  }, CONFIG.intervalo);

  console.log(`⏱️ Atualização automática iniciada (intervalo: ${CONFIG.intervalo}ms)`);
}

/**
 * Para a atualização automática (útil para pausar/retomar).
 */
function pausarAtualizacao() {
  if (intervaloAtualizacao) {
    clearInterval(intervaloAtualizacao);
    intervaloAtualizacao = null;
    console.log("⏸️ Atualização pausada");
  }
}

/**
 * Retoma a atualização automática.
 */
function retomarAtualizacao() {
  if (!intervaloAtualizacao) {
    iniciarAtualizacaoAutomatica();
    console.log("▶️ Atualização retomada");
  }
}

// ============================================================================
// NOTIFICAÇÕES DE CONCLUSÃO E RISCO
// ============================================================================

/**
 * Notifica quando um projeto é concluído.
 * Usa setTimeout para simular atraso de processamento.
 * 
 * @param {Projeto} projeto - Projeto concluído
 */
function notificarConclusao(projeto) {
  projeto.notificadoConcluido = true;

  // Simula atraso de processamento
  setTimeout(() => {
    adicionarNotificacao(
      `✅ Projeto "${projeto.nome}" foi concluído!`,
      "sucesso",
      6000
    );
    console.log(`🎉 ${projeto.toString()} - CONCLUÍDO`);
  }, 500);
}

/**
 * Notifica quando um projeto entra em risco.
 * Usa setTimeout para simular atraso de processamento.
 * 
 * @param {Projeto} projeto - Projeto em risco
 */
function notificarRisco(projeto) {
  projeto.notificadoEmRisco = true;

  setTimeout(() => {
    const motivo = projeto.diasRestantes <= 3
      ? `prazo vence em ${projeto.diasRestantes} dias`
      : `progresso ${projeto.progresso}% está abaixo do esperado`;

    adicionarNotificacao(
      `⚠️ Projeto "${projeto.nome}" está em risco (${motivo})`,
      "aviso",
      5000
    );
    console.warn(`⚠️ ${projeto.toString()} - EM RISCO`);
  }, 500);
}

/**
 * Adiciona uma notificação à fila de notificações.
 * Remove automaticamente após o tempo especificado.
 * 
 * @param {string} mensagem - Mensagem da notificação
 * @param {string} tipo - Tipo: 'info', 'sucesso', 'aviso', 'erro'
 * @param {number} duracao - Duração em ms antes de remover (0 = permanente)
 */
function adicionarNotificacao(mensagem, tipo = "info", duracao = 4000) {
  const id = Date.now();
  const notificacao = { id, mensagem, tipo, timestamp: new Date() };

  notificacoes.unshift(notificacao); // Adiciona no início
  console.log(`[${tipo.toUpperCase()}] ${mensagem}`);

  // Renderiza imediatamente
  renderizarNotificacoes();

  // Remove após duração especificada
  if (duracao > 0) {
    setTimeout(() => {
      removerNotificacao(id);
    }, duracao);
  }
}

/**
 * Remove uma notificação da fila.
 * 
 * @param {number} id - ID da notificação a remover
 */
function removerNotificacao(id) {
  notificacoes = notificacoes.filter(n => n.id !== id);
  renderizarNotificacoes();
}

// ============================================================================
// VERIFICAÇÃO DE PROJETOS EM RISCO
// ============================================================================

/**
 * Retorna um array com todos os projetos em risco.
 * Utiliza o método filter para filtragem.
 * 
 * @returns {Projeto[]} Array de projetos em risco
 */
function obterProjetosEmRisco() {
  return projetos.filter(projeto => {
    projeto.verificarRisco();
    return projeto.emRisco;
  });
}

/**
 * Retorna um array com todos os projetos concluídos.
 * 
 * @returns {Projeto[]} Array de projetos concluídos
 */
function obterProjetosConcluidos() {
  return projetos.filter(projeto => projeto.concluido);
}

/**
 * Retorna um array com todos os projetos em andamento.
 * 
 * @returns {Projeto[]} Array de projetos não concluídos e não em risco
 */
function obterProjetosEmAndamento() {
  return projetos.filter(projeto => 
    !projeto.concluido && !projeto.emRisco
  );
}

// ============================================================================
// CÁLCULOS E MÉTRICAS
// ============================================================================

/**
 * Calcula o progresso médio de todos os projetos.
 * Utiliza o método reduce para somar e calcular a média.
 * 
 * @returns {number} Progresso médio (0-100)
 */
function calcularProgressoMedio() {
  if (projetos.length === 0) return 0;

  const somaProgresso = projetos.reduce((acumulador, projeto) => {
    return acumulador + projeto.progresso;
  }, 0);

  return Math.round(somaProgresso / projetos.length);
}

/**
 * Calcula o progresso total da pasta de projetos.
 * Utiliza o método map para extrair progressos e reduce para somar.
 * 
 * @returns {number} Progresso total acumulado
 */
function calcularProgressoTotal() {
  return projetos
    .map(projeto => projeto.progresso)
    .reduce((total, progresso) => total + progresso, 0);
}

/**
 * Calcula estatísticas gerais dos projetos.
 * 
 * @returns {Object} Objeto com estatísticas
 */
function calcularEstatisticas() {
  const emRisco = obterProjetosEmRisco();
  const concluidos = obterProjetosConcluidos();
  const emAndamento = obterProjetosEmAndamento();

  return {
    total: projetos.length,
    concluidos: concluidos.length,
    emAndamento: emAndamento.length,
    emRisco: emRisco.length,
    progressoMedio: calcularProgressoMedio(),
    progressoTotal: calcularProgressoTotal(),
    percentualConclusao: projetos.length > 0 
      ? Math.round((concluidos.length / projetos.length) * 100) 
      : 0,
  };
}

/**
 * Retorna um projeto pelo ID.
 * 
 * @param {number} id - ID do projeto
 * @returns {Projeto|undefined} Projeto encontrado ou undefined
 */
function obterProjetoPorId(id) {
  return projetos.find(projeto => projeto.id === id);
}

/**
 * Busca projetos por nome (busca parcial).
 * Utiliza o método filter com expressão regular.
 * 
 * @param {string} termo - Termo de busca
 * @returns {Projeto[]} Array de projetos encontrados
 */
function buscarProjetosPorNome(termo) {
  const regex = new RegExp(termo, "i");
  return projetos.filter(projeto => regex.test(projeto.nome));
}

// ============================================================================
// RENDERIZAÇÃO (Delegada ao ui.js)
// ============================================================================

/**
 * Renderiza todos os projetos na interface.
 * Chama a função do ui.js que manipula o DOM.
 * 
 * @param {Projeto[]} listaProjestos - Array de projetos a renderizar
 */
function renderizarProjetos(listaProjestos) {
  if (typeof renderizarCardsProjestos === "function") {
    renderizarCardsProjestos(listaProjestos);
  }
}

/**
 * Renderiza todas as notificações na interface.
 * Chama a função do ui.js que manipula o DOM.
 */
function renderizarNotificacoes() {
  if (typeof renderizarListaNotificacoes === "function") {
    renderizarListaNotificacoes(notificacoes);
  }
}

/**
 * Atualiza as estatísticas exibidas na interface.
 * Chama a função do ui.js que manipula o DOM.
 */
function atualizarEstatisticas() {
  const stats = calcularEstatisticas();
  if (typeof atualizarPainelEstatisticas === "function") {
    atualizarPainelEstatisticas(stats);
  }
}

// ============================================================================
// INICIALIZAÇÃO DO DOCUMENTO
// ============================================================================

// Inicia a aplicação quando o DOM estiver pronto
document.addEventListener("DOMContentLoaded", iniciarAplicacao);