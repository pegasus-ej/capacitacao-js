/**
 * api.js
 * Responsável pela comunicação com a API externa e manipulação de dados.
 */

const API_URL = "https://69ac5d0a9ca639a5217ecd0b.mockapi.io/capacitacaojs/projetos";

/**
 * Busca os projetos da API externa.
 * Realiza requisição HTTP, trata erros e converte para objetos Projeto.
 * 
 * @returns {Promise<Projeto[]>} Array de objetos Projeto
 * @throws {Error} Se a requisição falhar ou dados forem inválidos
 */
async function buscarProjetos() {
  try {
    console.log("🔄 Buscando projetos da API...");

    const resposta = await fetch(API_URL);

    // Verifica se a resposta foi bem-sucedida
    if (!resposta.ok) {
      throw new Error(`Erro HTTP ${resposta.status}: ${resposta.statusText}`);
    }

    const dados = await resposta.json();

    // Valida se os dados são um array
    if (!Array.isArray(dados)) {
      throw new Error("Dados retornados não são um array válido");
    }

    // Converte os dados brutos em objetos Projeto
    const projetos = converterParaProjetos(dados);

    console.log(`✅ ${projetos.length} projetos carregados com sucesso`);
    return projetos;

  } catch (erro) {
    console.error("❌ Erro ao buscar projetos:", erro.message);
    throw erro; // Relança o erro para tratamento no app.js
  }
}

/**
 * Converte um array de objetos brutos em array de objetos Projeto.
 * Filtra e valida dados antes da conversão.
 * 
 * @param {Array} dados - Array bruto recebido da API
 * @returns {Projeto[]} Array de objetos Projeto validados
 */
function converterParaProjetos(dados) {
  return dados
    .filter(item => validarDadosProjeto(item)) // Filtra itens válidos
     .map(item => new Projeto({
        id: item.id,
         nome: item.nome,
         progresso: item.progresso,
        prazo: item.prazo || 0,
        dataInicio: item.dataInicio,
        dataTerminio: item.dataTerminio,
        dataFim: item.dataFim,
        finalizado: item.finalizado || false
      }));
}

/**
 * Valida se um objeto contém os campos obrigatórios de um projeto.
 * 
 * @param {Object} item - Objeto a ser validado
 * @returns {boolean} True se o objeto é válido
 */
function validarDadosProjeto(item) {
  const camposObrigatorios = ["id", "nome", "progresso"];
  
  const valido = camposObrigatorios.every(campo => item.hasOwnProperty(campo));
  
  if (!valido) {
    console.warn(`⚠️ Projeto ignorado por campos faltantes:`, item);
  }
  
  return valido;
}

/**
 * Simula uma busca com retry em caso de falha.
 * Tenta novamente até 3 vezes com intervalo de 1 segundo.
 * 
 * @param {number} tentativas - Número máximo de tentativas (padrão: 3)
 * @returns {Promise<Projeto[]>} Array de projetos
 */
async function buscarProjetosComRetry(tentativas = 3) {
  for (let i = 1; i <= tentativas; i++) {
    try {
      return await buscarProjetos();
    } catch (erro) {
      if (i === tentativas) {
        throw erro; // Última tentativa, relança o erro
      }
      console.warn(`⚠️ Tentativa ${i} falhou. Tentando novamente em 1 segundo...`);
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
}