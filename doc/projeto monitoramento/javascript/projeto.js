/**
 * projeto.js
 * Classe que representa um projeto no sistema de monitoramento.
 */

class Projeto {
  constructor({ id, nome, progresso, prazo, dataInicio, dataTerminio, dataFim, finalizado }) {
    this.id = id;
    this.nome = nome;
    this.progresso = Number(progresso) || 0;
    this.prazo = Number(prazo) || 0;
    this.dataInicio = dataInicio ? new Date(dataInicio) : new Date();
    this.dataTerminio = (dataTerminio || dataFim) ? new Date(dataTerminio || dataFim) : null;

    this.concluido = finalizado || this.progresso >= 100;
   
    // Estado interno
    this.concluido = this.progresso >= 100;
    this.emRisco = false;
    this.notificadoConcluido = false;
    this.notificadoEmRisco = false;
  }

  /**
   * Aumenta o progresso do projeto pelo valor informado.
   * Garante que o progresso não ultrapasse 100%.
   * @param {number} incremento - Valor a ser adicionado ao progresso
   */
  atualizarProgresso(incremento) {
    if (this.concluido) return;

    this.progresso = Math.min(100, this.progresso + incremento);

    if (this.progresso >= 100) {
      this.progresso = 100;
      this.concluido = true;
    }
  }

  /**
   * Calcula quantos dias restam até o prazo de término.
   * @returns {number} Dias restantes (negativo se já passou)
   */
  get diasRestantes() {
    if (!this.dataTerminio) return this.prazo;
    const hoje = new Date();
    const diff = this.dataTerminio - hoje;
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }

  /**
   * Calcula o progresso esperado com base no tempo decorrido.
   * @returns {number} Progresso esperado em porcentagem (0-100)
   */
  get progressoEsperado() {
    if (!this.dataInicio || !this.dataTerminio) return 0;

    const hoje = new Date();
    const total = this.dataTerminio - this.dataInicio;
    const decorrido = hoje - this.dataInicio;

    if (total <= 0) return 100;
    return Math.min(100, Math.max(0, (decorrido / total) * 100));
  }

  /**
   * Verifica se o projeto está em risco.
   * Critério: progresso real está mais de 20% abaixo do esperado
   * ou prazo vence em menos de 3 dias com progresso abaixo de 90%.
   * @returns {boolean}
   */
  verificarRisco() {
    if (this.concluido) {
      this.emRisco = false;
      return false;
    }

    const atrasado = this.progresso < this.progressoEsperado - 20;
    const prazoUrgente = this.dataTerminio && this.diasRestantes <= 3 && this.progresso < 90;

    this.emRisco = atrasado || prazoUrgente;
    return this.emRisco;
  }

  /**
   * Retorna o status atual do projeto como string.
   * @returns {'concluido'|'em-risco'|'em-andamento'}
   */
  get status() {
    if (this.concluido) return "concluido";
    if (this.emRisco) return "em-risco";
    return "em-andamento";
  }

  toString() {
    return `[Projeto #${this.id}] ${this.nome} — ${this.progresso}% (${this.status})`;
  }
}
