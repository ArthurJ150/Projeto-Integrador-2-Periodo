
import { Atleta } from "./Atleta.js";
import { Maratona } from "./Maratona.js";
import { TrailRunning } from "./TrailRunning.js";

export class CompeticaoController {
    // Mantém em memória os atletas e as competições do sistema.
    #vetCompeticoes;
    #vetAtletas;

    // Inicializa as listas vazias e restaura os dados persistidos.
    constructor() {
        this.#vetCompeticoes = [];
        this.#vetAtletas = [];

        this.carregarDados();

    }

    // ---------- Métodos para Atletas ----------
    // Localiza um atleta pelo documento de identidade.
    consultarAtleta(docIdentidade) {
        return this.#vetAtletas.find(atleta => atleta.docIdentidade === docIdentidade);
    }

    // Cadastra um atleta novo, impedindo documentos repetidos.
    cadastrarAtleta(nome, dataNascimento, nacionalidade, modalidade, docIdentidade) {
        let atleta = this.consultarAtleta(docIdentidade);
        if (atleta === undefined) {
            this.#vetAtletas.push(new Atleta(nome, dataNascimento, nacionalidade, modalidade, docIdentidade));
            this.salvarLocalStorage();
            return true;
        }
        return false;
    }

    // Atualiza os dados de um atleta já cadastrado.
    atualizarAtleta(docIdentidade, nome, dataNascimento, nacionalidade, modalidade) {
        let atleta = this.consultarAtleta(docIdentidade);
        if (atleta !== undefined) {
            if (nome !== "" || nome !== atleta.nome) {
                atleta.nome = nome;
            }
            if (dataNascimento !== "" || dataNascimento !== atleta.dataNascimento) {
                atleta.dataNascimento = dataNascimento;
            }
            if (nacionalidade !== "" || nacionalidade !== atleta.nacionalidade) {
                atleta.nacionalidade = nacionalidade;
            }
            if (modalidade !== "") {
                atleta.adicionarModalidade(modalidade);
            }
            this.salvarLocalStorage();
            return true;
        }
        return false;
    }

    // Desativa o atleta em vez de apagá-lo para preservar seu histórico.
    excluirAtleta(docIdentidade) {
        //IMPORTANTE: a função de exlcuir um atleta não o remove do sistema, apenas muda seu status para desabilitado
        // Isso é feito para manter o histórico de participações do atleta em competições
        // Atletas desabilitados não serão mostrados nas listagens e não poderão ser inscritos em novas competições
        let atleta = this.consultarAtleta(docIdentidade);
        if (atleta !== undefined) {
            atleta.habilitado = false;
            this.salvarLocalStorage();
            return true;
        }
        return false;
    }

    // Calcula a idade atual a partir da data de nascimento no formato ISO.
    calcularIdade(dataNascimento) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(dataNascimento)) {
            return null;
        }

        const [ano, mes, dia] = dataNascimento.split("-").map(Number);
        const hoje = new Date();
        const mesAtual = hoje.getMonth() + 1;
        const aniversarioPendente = mesAtual < mes ||
            (mesAtual === mes && hoje.getDate() < dia);
        return hoje.getFullYear() - ano - Number(aniversarioPendente);
    }

    // Formata os atletas ativos em objetos usados pela View.
    listarAtletas() {
        var vetObjLiteraisAtletals = [];
        this.#vetAtletas.forEach(atleta => {
            if (atleta.habilitado) {
                vetObjLiteraisAtletals.push({
                    nome: atleta.nome,
                    // A View precisa da chave para abrir a ficha certa, inclusive entre homônimos.
                    docIdentidade: atleta.docIdentidade,
                    idade: this.calcularIdade(atleta.dataNascimento),
                    nacionalidade: atleta.nacionalidade,
                    modalidade: atleta.modalidade
                });
            }
        });
        return vetObjLiteraisAtletals;
    }

    // Filtra atletas habilitados pela modalidade informada.
    filtrarAtletasPorModalidade(modalidade) {
        var vetObjLiteraisAtletals = [];
        this.#vetAtletas.forEach(atleta => {
            if (atleta.habilitado && atleta.modalidade.includes(modalidade)) {
                vetObjLiteraisAtletals.push({
                    nome: atleta.nome,
                    idade: this.calcularIdade(atleta.dataNascimento),
                    nacionalidade: atleta.nacionalidade,
                    modalidade: atleta.modalidade
                });
            }
        });
        return vetObjLiteraisAtletals;
    }

    // Filtra atletas habilitados pelo texto do nome.
    filtrarAtletasPorNome(nome) {
        var vetObjLiteraisAtletals = [];
        this.#vetAtletas.forEach(atleta => {
            if (atleta.habilitado && atleta.nome.includes(nome)) {
                vetObjLiteraisAtletals.push({
                    nome: atleta.nome,
                    idade: this.calcularIdade(atleta.dataNascimento),
                    nacionalidade: atleta.nacionalidade,
                    modalidade: atleta.modalidade
                });
            }
        });
        return vetObjLiteraisAtletals;
    }

    // Lista as competições nas quais um atleta participou.
    mostrarCompeticoesParticipadasPorAtleta(docIdentidade) {
        let atleta = this.consultarAtleta(docIdentidade);
        if (atleta !== undefined) {
            var vetObjLiteraisCompeticoes = [];
            this.#vetCompeticoes.forEach(competicao => {
                if (competicao.participantes.includes(atleta)) {
                    vetObjLiteraisCompeticoes.push({
                        nome: competicao.nome,
                        data: competicao.data,
                        local: competicao.local,
                        modalidade: competicao instanceof Maratona ? "Maratona" : "Trail Running"
                    });
                }
            });
            return vetObjLiteraisCompeticoes;
        }
        return [];
    }

    // ---------- Métodos para Competições ----------
    // Localiza uma competição pelo nome.
    consultarCompeticao(nome) {
        return this.#vetCompeticoes.find(competicao => competicao.nome === nome);
    }

    // Cria uma Maratona nova quando o nome ainda não existe.
    cadastrarMaratona(nome, local, data, distancia, capacidade, altimetria, percursoUrbano) {
        let competicao = this.consultarCompeticao(nome);
        if (competicao === undefined) {
            this.#vetCompeticoes.push(new Maratona(nome, local, data, distancia, capacidade, altimetria, percursoUrbano));
            this.salvarLocalStorage();
            return true;
        }
        return false;
    }

    // Usa o nome anterior para localizar a prova durante uma renomeação e evitar nomes duplicados.
    // Usa o nome anterior para localizar a prova durante uma renomeação e evitar nomes duplicados.
    editarMaratona(nome, local, data, distancia, capacidade, altimetria, percursoUrbano, nomeAnterior = nome) {
        let competicao = this.consultarCompeticao(nomeAnterior);
        if (nome !== nomeAnterior && this.consultarCompeticao(nome) !== undefined) {
            return false;
        }
        if (competicao !== undefined && competicao instanceof Maratona) {
            if (nome !== "" || nome !== competicao.nome) {
                competicao.nome = nome;
            }
            if (local !== "" || local !== competicao.local) {
                competicao.local = local;
            }
            if (data !== "" || data !== competicao.data) {
                competicao.data = data;
            }
            if (distancia !== "" || distancia !== competicao.distancia) {
                competicao.distancia = distancia;
            }
            if (capacidade !== "" || capacidade !== competicao.capacidade) {
                competicao.capacidade = capacidade;
            }
            if (altimetria !== "" || altimetria !== competicao.altimetria) {
                competicao.altimetria = altimetria;
            }
            if (percursoUrbano !== "" || percursoUrbano !== competicao.percursoUrbano) {
                competicao.percursoUrbano = percursoUrbano;
            }
            this.salvarLocalStorage();
            return true;
        }
        return false;
    }

    // Cria um Trail Running novo quando o nome ainda não existe.
    cadastrarTrailRunning(nome, local, data, distancia, capacidade, tipoTerreno, nivelDificuldade, checkpoints, tipoDisputa) {
        let competicao = this.consultarCompeticao(nome);
        if (competicao === undefined) {
            this.#vetCompeticoes.push(new TrailRunning(nome, local, data, distancia, capacidade, tipoTerreno, nivelDificuldade, checkpoints, tipoDisputa));
            this.salvarLocalStorage();
            return true;
        }
        return false;
    }

    // Atualiza os dados específicos de um Trail Running existente.
    // Usa o nome anterior para localizar a prova durante uma renomeação e evitar nomes duplicados.
    editarTrailRunning(nome, local, data, distancia, capacidade, tipoTerreno, nivelDificuldade, checkpoints, tipoDisputa, nomeAnterior = nome) {
        let competicao = this.consultarCompeticao(nomeAnterior);
        if (nome !== nomeAnterior && this.consultarCompeticao(nome) !== undefined) {
            return false;
        }
        if (competicao !== undefined && competicao instanceof TrailRunning) {
            if (nome !== "" || nome !== competicao.nome) {
                competicao.nome = nome;
            }
            if (local !== "" || local !== competicao.local) {
                competicao.local = local;
            }
            if (data !== "" || data !== competicao.data) {
                competicao.data = data;
            }
            if (distancia !== "" || distancia !== competicao.distancia) {
                competicao.distancia = distancia;
            }
            if (capacidade !== "" || capacidade !== competicao.capacidade) {
                competicao.capacidade = capacidade;
            }
            if (tipoTerreno !== "" || tipoTerreno !== competicao.tipoTerreno) {
                competicao.tipoTerreno = tipoTerreno;
            }
            if (nivelDificuldade !== "" || nivelDificuldade !== competicao.nivelDificuldade) {
                competicao.nivelDificuldade = nivelDificuldade;
            }
            if (checkpoints !== "" || checkpoints !== competicao.checkpoints) {
                competicao.checkpoints = checkpoints;
            }
            if (tipoDisputa !== "" || tipoDisputa !== competicao.tipoDisputa) {
                competicao.tipoDisputa = tipoDisputa;
            }
            this.salvarLocalStorage();
            return true;
        }
        return false;
    }

    // Remove uma competição da lista em memória.
    deletarCompeticao(nome) {
        let competicao = this.consultarCompeticao(nome);
        if (competicao !== undefined) {
            const index = this.#vetCompeticoes.indexOf(competicao);
            this.#vetCompeticoes.splice(index, 1);
            this.salvarLocalStorage();
            return true;
        }
        return false;
    }

    // Inscreve um atleta em uma competição, respeitando as regras do modelo.
    cadastrarAtletaEmCompeticao(nomeCompeticao, docIdentidade) {
        let competicao = this.consultarCompeticao(nomeCompeticao);
        let atleta = this.consultarAtleta(docIdentidade);
        if (competicao !== undefined && competicao.adicionarParticipante(atleta)) {
            // A gravação fica direto no if para simplificar o fluxo e só ocorre após a inclusão.
            this.salvarLocalStorage();
            return true;
        }
        return false;
    }

    // Remove a inscrição de um atleta em uma competição.
    // A ação Remover da tabela precisa atualizar o modelo e persistir a remoção.
    removerAtletaDaCompeticao(nomeCompeticao, docIdentidade) {
        let competicao = this.consultarCompeticao(nomeCompeticao);
        let atleta = this.consultarAtleta(docIdentidade);
        if (competicao !== undefined && competicao.removerParticipante(atleta)) {
            this.salvarLocalStorage();
            return true;
        }
        return false;
    }

    // Retorna competições filtradas pela modalidade.
    filtrarCompeticoesPorModalidade(modalidade) {
        let vetObjLiteraisCompeticoes = [];
        this.#vetCompeticoes.forEach(competicao => {
            if (competicao instanceof Maratona && modalidade === "Maratona") {
                vetObjLiteraisCompeticoes.push({
                    nome: competicao.nome,
                    local: competicao.local,
                    data: competicao.data,
                    distancia: competicao.distancia,
                    capacidade: competicao.capacidade,
                    modalidade: competicao instanceof Maratona ? "Maratona" : "Trail Running"
                });
            } else if (competicao instanceof TrailRunning && modalidade === "Trail Running") {
                vetObjLiteraisCompeticoes.push({
                    nome: competicao.nome,
                    local: competicao.local,
                    data: competicao.data,
                    distancia: competicao.distancia,
                    capacidade: competicao.capacidade,
                    modalidade: competicao instanceof Maratona ? "Maratona" : "Trail Running"
                });
            }
        });
        return vetObjLiteraisCompeticoes;
    }

    // Retorna competições cujo nome contém o texto pesquisado.
    filtrarCompeticoesPorNome(nome) {
        let vetObjLiteraisCompeticoes = [];
        this.#vetCompeticoes.forEach(competicao => {
            if (competicao.nome.includes(nome)) {
                vetObjLiteraisCompeticoes.push({
                    nome: competicao.nome,
                    local: competicao.local,
                    data: competicao.data,
                    distancia: competicao.distancia,
                    capacidade: competicao.capacidade,
                    modalidade: competicao instanceof Maratona ? "Maratona" : "Trail Running"
                });
            }
        });
        return vetObjLiteraisCompeticoes;
    }

    // Salva os dois vetores, inclusive quando estiverem vazios.
    salvarLocalStorage() {
        let strJSONVetCompeticoes = "[";

        for (let i = 0; i < this.#vetCompeticoes.length; i++) {
            strJSONVetCompeticoes += this.#vetCompeticoes[i].stringify();

            if (i < this.#vetCompeticoes.length - 1) {
                strJSONVetCompeticoes += ",";
            }
        }

        strJSONVetCompeticoes += "]";
        localStorage.setItem("competicoesSalvas", strJSONVetCompeticoes);


        let strJSONVetAtletas = "[";

        for (let i = 0; i < this.#vetAtletas.length; i++) {
            strJSONVetAtletas += this.#vetAtletas[i].stringify();

            if (i < this.#vetAtletas.length - 1) {
                strJSONVetAtletas += ",";
            }
        }

        strJSONVetAtletas += "]";
        localStorage.setItem("atletasSalvos", strJSONVetAtletas);
    }

    carregarDados() {
        let vetAtletasSalvos = [];
        let vetCompeticoesSalvas = [];

        if (localStorage.hasOwnProperty("atletasSalvos")) {
            let strJSONVetAtletas = localStorage.getItem("atletasSalvos");
            vetAtletasSalvos = JSON.parse(strJSONVetAtletas);
        }

        if (vetAtletasSalvos.length > 0) {
            vetAtletasSalvos.forEach(objLitAtleta => {
                let atleta = new Atleta(
                    objLitAtleta.nome,
                    objLitAtleta.dataNascimento,
                    objLitAtleta.nacionalidade,
                    objLitAtleta.modalidade,
                    objLitAtleta.docIdentidade
                );

                atleta.habilitado = objLitAtleta.habilitado;

                this.#vetAtletas.push(atleta);
            });
        } else {
            this.#vetAtletas = [
                new Atleta("Atleta 1", "1990-01-01", "Brasil", ["Maratona"], "00123456789"),
                new Atleta("Atleta 2", "1985-05-15", "Argentina", ["Trail Running"], "00987654321")
            ];
        }

        if (localStorage.hasOwnProperty("competicoesSalvas")) {
            let strJSONVetCompeticoes = localStorage.getItem("competicoesSalvas");
            vetCompeticoesSalvas = JSON.parse(strJSONVetCompeticoes);
        }
        if (vetCompeticoesSalvas.length > 0) {
            vetCompeticoesSalvas.forEach((objLitCompeticao, indice) => {

                if (vetCompeticoesSalvas[indice].modalidade === "Trail Running") {
                    this.#vetCompeticoes.push(new TrailRunning(objLitCompeticao.nome, objLitCompeticao.local, objLitCompeticao.data, objLitCompeticao.distancia, objLitCompeticao.capacidade, objLitCompeticao.tipoTerreno, objLitCompeticao.nivelDificuldade, objLitCompeticao.checkpoints, objLitCompeticao.tipoDisputa));
                }
                if (vetCompeticoesSalvas[indice].modalidade === "Maratona") {
                    this.#vetCompeticoes.push(new Maratona(objLitCompeticao.nome, objLitCompeticao.local, objLitCompeticao.data, objLitCompeticao.distancia, objLitCompeticao.capacidade, objLitCompeticao.altimetria, objLitCompeticao.percursoUrbano));
                }
            });
        } else {
            this.#vetCompeticoes = [
                new TrailRunning("Campeonato Brasileiro", "São Paulo", "2023-08-15", 42, 100, "Montanhoso", "Difícil", 5, "Individual"),
                new Maratona("Campeonato Estadual", "Rio de Janeiro", "2023-09-20", 42, 100, 350, true, [])
            ];
        }
    }
}

/* -------------- Testes do localStorage --------------

controller.cadastrarAtleta("Atleta 3", "1995-03-20", "Chile", ["Maratona", "Trail Running"], "111222333");
controller.cadastrarMaratona("Competição 3", "Local 3", "2023-12-20", 10, 200, 100, false); 
const controller = new CompeticaoController();
controller.salvarLocalStorage();
*/

