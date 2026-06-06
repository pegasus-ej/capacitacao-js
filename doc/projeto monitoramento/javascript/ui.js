/**
 * ui.js
 * Responsável pela manipulação do DOM, renderização de elementos
 * e atualização dinâmica da interface.
 */

// ============================================================================
// SELETORES DO DOM
// ============================================================================

const SELETORES = {
  containerProjetos: ".projetos-container",
  containerNotificacoes: ".notificacoes-container",
  paineEstatisticas: ".painel-estatisticas",
  btnPausar: ".btn-pausar",
  btnRetomar: ".btn-retomar",
};

// ============================================================================
// RENDERIZAÇÃO DE PROJETOS
// ============================================================================

/**
 * Renderiza todos os projetos como cards na interface.
 * Remove cards antigos e cria novos baseado no array de projetos.
 * 
 * @param {Projeto[]} listaProjestos - Array de projetos a renderizar
 */
function renderizarCardsProjestos(listaProjestos) {
  const container = document.querySelector(SELETORES.containerProjetos);

  if (!container) {
    console.warn(`⚠️ Container de projetos não encontrado: ${SELETORES.containerProjetos}`);
    return;
  }

  // Limpa os cards antigos
  container.innerHTML = "";

  // Se não há projetos, exibe mensagem
  if (listaProjestos.length === 0) {
    container.innerHTML = `
      <div class="mensagem-vazia">
        <p>Nenhum projeto disponível no momento.</p>
      </div>
    `;
    return;
  }

  // Cria um card para cada projeto
  listaProjestos.forEach(projeto => {
    const card = criarCardProjeto(projeto);
    container.appendChild(card);
  });

  console.log(`🎨 ${listaProjestos.length} cards de projetos renderizados`);
}

/**
 * Cria um elemento card de projeto.
 * 
 * @param {Projeto} projeto - Objeto projeto a renderizar
 * @returns {HTMLElement} Elemento div do card
 */
function criarCardProjeto(projeto) {
  const card = document.createElement("div");
  card.className = `card-projeto status-${projeto.status}`;
  card.dataset.projetoId = projeto.id;

  // Cores de barra de progresso conforme status
  const corBarra = obterCorProgresso(projeto.status);
  
  // Informações de risco/urgência
  const infoRisco = projeto.emRisco
    ? `<span class="badge-risco">⚠️ EM RISCO</span>`
    : "";

  const infoConcluido = projeto.concluido
    ? `<span class="badge-concluido">✅ CONCLUÍDO</span>`
    : "";

  card.innerHTML = `
    <div class="card-header">
      <h3 class="projeto-nome">${escaparHTML(projeto.nome)}</h3>
      <div class="badges">
        ${infoConcluido}
        ${infoRisco}
      </div>
    </div>

    <div class="card-body">
      <div class="info-progresso">
        <span class="progresso-valor">${projeto.progresso}%</span>
        <span class="progresso-esperado">(esperado: ${Math.round(projeto.progressoEsperado)}%)</span>
      </div>

      <div class="barra-progresso">
        <div 
          class="barra-progresso-fill" 
          style="width: ${projeto.progresso}%; background-color: ${corBarra};"
        ></div>
      </div>

      <div class="info-datas">
        <div class="info-item">
          <span class="label">Início:</span>
          <span class="valor">${formatarData(projeto.dataInicio)}</span>
        </div>
        <div class="info-item">
          <span class="label">Término:</span>
          <span class="valor">${formatarData(projeto.dataTerminio)}</span>
        </div>
      </div>

      <div class="info-prazo">
        <span class="label">Dias Restantes:</span>
        <span class="valor ${obterClassePrazo(projeto.diasRestantes)}">
          ${projeto.diasRestantes} dias
        </span>
      </div>
    </div>

    <div class="card-footer">
      <small class="projeto-id">ID: #${projeto.id}</small>
      <small class="projeto-status">${projeto.status.toUpperCase()}</small>
    </div>
  `;

  return card;
}

/**
 * Obtém a cor da barra de progresso baseado no status.
 * 
 * @param {string} status - Status do projeto
 * @returns {string} Código de cor hexadecimal
 */
function obterCorProgresso(status) {
  const cores = {
    "concluido": "#4CAF50",      // Verde
    "em-risco": "#FF9800",       // Laranja
    "em-andamento": "#2196F3",   // Azul
  };
  return cores[status] || "#9E9E9E"; // Cinza padrão
}

/**
 * Obtém a classe CSS para exibição do prazo.
 * 
 * @param {number} diasRestantes - Dias até o prazo
 * @returns {string} Nome da classe CSS
 */
function obterClassePrazo(diasRestantes) {
  if (diasRestantes <= 0) return "prazo-vencido";
  if (diasRestantes <= 3) return "prazo-urgente";
  if (diasRestantes <= 7) return "prazo-proximo";
  return "prazo-normal";
}

// ============================================================================
// RENDERIZAÇÃO DE NOTIFICAÇÕES
// ============================================================================

/**
 * Renderiza todas as notificações na interface.
 * Remove notificações antigas e cria novas baseado no array.
 * 
 * @param {Array} listaNotificacoes - Array de notificações a renderizar
 */
function renderizarListaNotificacoes(listaNotificacoes) {
  const container = document.querySelector(SELETORES.containerNotificacoes);

  if (!container) {
    console.warn(`⚠️ Container de notificações não encontrado: ${SELETORES.containerNotificacoes}`);
    return;
  }

  // Limpa notificações antigas
  container.innerHTML = "";

  // Se não há notificações, exibe mensagem
  if (listaNotificacoes.length === 0) {
    container.innerHTML = `
      <div class="notificacao-vazia">
        <small>Nenhuma notificação no momento</small>
      </div>
    `;
    return;
  }

  // Cria um item para cada notificação
  listaNotificacoes.forEach(notificacao => {
    const item = criarItemNotificacao(notificacao);
    container.appendChild(item);
  });

  console.log(`📢 ${listaNotificacoes.length} notificações renderizadas`);
}

/**
 * Cria um elemento de notificação.
 * 
 * @param {Object} notificacao - Objeto notificação com id, mensagem, tipo
 * @returns {HTMLElement} Elemento div da notificação
 */
function criarItemNotificacao(notificacao) {
  const item = document.createElement("div");
  item.className = `notificacao tipo-${notificacao.tipo}`;
  item.dataset.notificacaoId = notificacao.id;

  const icone = obterIconeNotificacao(notificacao.tipo);
  const hora = formatarHora(notificacao.timestamp);

  item.innerHTML = `
    <div class="notificacao-conteudo">
      <span class="notificacao-icone">${icone}</span>
      <div class="notificacao-texto">
        <p class="notificacao-mensagem">${escaparHTML(notificacao.mensagem)}</p>
        <small class="notificacao-hora">${hora}</small>
      </div>
    </div>
    <button class="btn-fechar-notificacao" aria-label="Fechar notificação">
      ✕
    </button>
  `;

  // Adiciona evento de fechamento
  const btnFechar = item.querySelector(".btn-fechar-notificacao");
  btnFechar.addEventListener("click", () => {
    removerNotificacao(notificacao.id);
    item.remove();
  });

  return item;
}

/**
 * Obtém o ícone para cada tipo de notificação.
 * 
 * @param {string} tipo - Tipo de notificação
 * @returns {string} Ícone em texto/emoji
 */
function obterIconeNotificacao(tipo) {
  const icones = {
    "sucesso": "✅",
    "aviso": "⚠️",
    "erro": "❌",
    "info": "ℹ️",
  };
  return icones[tipo] || "📌";
}

// ============================================================================
// RENDERIZAÇÃO DE ESTATÍSTICAS
// ============================================================================

/**
 * Atualiza o painel de estatísticas com os dados calculados.
 * 
 * @param {Object} estatisticas - Objeto com estatísticas
 */
function atualizarPainelEstatisticas(estatisticas) {
  const painel = document.querySelector(SELETORES.paineEstatisticas);

  if (!painel) {
    console.warn(`⚠️ Painel de estatísticas não encontrado: ${SELETORES.paineEstatisticas}`);
    return;
  }

  painel.innerHTML = `
    <div class="stat-item">
      <span class="stat-label">Total de Projetos</span>
      <span class="stat-valor">${estatisticas.total}</span>
    </div>

    <div class="stat-item">
      <span class="stat-label">Concluídos</span>
      <span class="stat-valor concluido">${estatisticas.concluidos}</span>
    </div>

    <div class="stat-item">
      <span class="stat-label">Em Andamento</span>
      <span class="stat-valor andamento">${estatisticas.emAndamento}</span>
    </div>

    <div class="stat-item">
      <span class="stat-label">Em Risco</span>
      <span class="stat-valor risco">${estatisticas.emRisco}</span>
    </div>

    <div class="stat-item">
      <span class="stat-label">Progresso Médio</span>
      <span class="stat-valor">${estatisticas.progressoMedio}%</span>
    </div>

    <div class="stat-item">
      <span class="stat-label">Percentual Conclusão</span>
      <span class="stat-valor">${estatisticas.percentualConclusao}%</span>
    </div>
  `;

  console.log(`📊 Painel de estatísticas atualizado`);
}

// ============================================================================
// UTILITÁRIOS
// ============================================================================

/**
 * Formata uma data para o padrão brasileiro (DD/MM/YYYY).
 * 
 * @param {Date|string} data - Data a formatar
 * @returns {string} Data formatada
 */
function formatarData(data) {
  if (!data) return "N/A";

  if (typeof data === "string") {
    data = new Date(data);
  }

  if (!(data instanceof Date) || isNaN(data)) {
    return "Data inválida";
  }

  const dia = String(data.getDate()).padStart(2, "0");
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const ano = data.getFullYear();

  return `${dia}/${mes}/${ano}`;
}

/**
 * Formata uma hora para o padrão HH:MM:SS.
 * 
 * @param {Date} data - Data/hora a formatar
 * @returns {string} Hora formatada
 */
function formatarHora(data) {
  if (!data || !(data instanceof Date)) return "";

  const horas = String(data.getHours()).padStart(2, "0");
  const minutos = String(data.getMinutes()).padStart(2, "0");
  const segundos = String(data.getSeconds()).padStart(2, "0");

  return `${horas}:${minutos}:${segundos}`;
}

/**
 * Escapa caracteres especiais de HTML para evitar injeção.
 * 
 * @param {string} texto - Texto a escapar
 * @returns {string} Texto escapado
 */
function escaparHTML(texto) {
  const div = document.createElement("div");
  div.textContent = texto;
  return div.innerHTML;
}

/**
 * Inicializa os event listeners dos botões de controle.
 */
function inicializarBotoes() {
  const btnPausar = document.querySelector(SELETORES.btnPausar);
  const btnRetomar = document.querySelector(SELETORES.btnRetomar);

  if (btnPausar) {
    btnPausar.addEventListener("click", () => {
      pausarAtualizacao();
      btnPausar.style.display = "none";
      btnRetomar.style.display = "inline-block";
    });
  }

  if (btnRetomar) {
    btnRetomar.addEventListener("click", () => {
      retomarAtualizacao();
      btnRetomar.style.display = "none";
      btnPausar.style.display = "inline-block";
    });
  }
}

// ============================================================================
// INICIALIZAÇÃO DO UI
// ============================================================================

// Inicializa botões quando o DOM estiver pronto
document.addEventListener("DOMContentLoaded", inicializarBotoes);