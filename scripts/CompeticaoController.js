
import { Atleta } from "./Atleta.js";
import { Maratona } from "./Maratona.js";
import { TrailRunning } from "./TrailRunning.js";

export class CompeticaoController {
    // Mantém em memória os atletas e as competições do sistema.
    #vetCompeticoes;
    #vetAtletas;

    // Inicializa as listas vazias.
    constructor() {
        this.#vetCompeticoes = [];
        this.#vetAtletas = [];

        this.carregarDados();

    }

    // ---------- Métodos para Atletas ----------
    // Localiza um atleta pelo documento de identidade.
    #buscarAtleta(docIdentidade) {
        return this.#vetAtletas.find(atleta => atleta.docIdentidade === docIdentidade);
    }

    // DTO: a View recebe dados, nunca a instância de Atleta.
    #dadosAtleta(atleta) {
        return {
            nome: atleta.nome,
            docIdentidade: atleta.docIdentidade,
            dataNascimento: atleta.dataNascimento,
            idade: this.calcularIdade(atleta.dataNascimento),
            nacionalidade: atleta.nacionalidade,
            modalidade: atleta.modalidade,
            habilitado: atleta.habilitado
        };
    }

    consultarAtleta(docIdentidade) {
        let atleta = this.#buscarAtleta(docIdentidade);
        if (atleta !== undefined) {
            return this.#dadosAtleta(atleta);
        }
    }

    // Cadastra um atleta novo, impedindo documentos repetidos.
    cadastrarAtleta(nome, dataNascimento, nacionalidade, modalidade, docIdentidade) {
        let atleta = this.#buscarAtleta(docIdentidade);
        if (atleta === undefined) {
            this.#vetAtletas.push(new Atleta(nome, dataNascimento, nacionalidade, [modalidade], docIdentidade));
            this.salvarLocalStorage();
            return true;
        }
        return false;
    }

    // Atualiza os dados de um atleta já cadastrado.
    atualizarAtleta(docIdentidade, nome, dataNascimento, nacionalidade, modalidade) {
        let atleta = this.#buscarAtleta(docIdentidade);
        if (atleta !== undefined) {
            if (nome !== "" && nome !== undefined && nome !== atleta.nome) {
                atleta.nome = nome;
            }
            if (dataNascimento !== "" && dataNascimento !== undefined && dataNascimento !== atleta.dataNascimento) {
                atleta.dataNascimento = dataNascimento;
            }
            if (nacionalidade !== "" && nacionalidade !== undefined && nacionalidade !== atleta.nacionalidade) {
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
        let atleta = this.#buscarAtleta(docIdentidade);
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
        let vetObjLiteraisAtletas = [];
        for (let atleta of this.#vetAtletas) {
            if (atleta.habilitado) {
                vetObjLiteraisAtletas.push(this.#dadosAtleta(atleta));
            }
        }
        return vetObjLiteraisAtletas;
    }
    // Filtra atletas habilitados pela modalidade informada.
    filtrarAtletasPorModalidade(modalidade) {
        let vetObjLiteraisAtletas = [];
        for (let atleta of this.#vetAtletas) {
            if (atleta.habilitado && atleta.modalidade.includes(modalidade)) {
                vetObjLiteraisAtletas.push(this.#dadosAtleta(atleta));
            }
        }
        return vetObjLiteraisAtletas;
    }
    // Filtra atletas habilitados pelo texto do nome.
    filtrarAtletasPorNome(nome) {
        let vetObjLiteraisAtletas = [];
        for (let atleta of this.#vetAtletas) {
            if (atleta.habilitado && atleta.nome.includes(nome)) {
                vetObjLiteraisAtletas.push(this.#dadosAtleta(atleta));
            }
        }
        return vetObjLiteraisAtletas;
    }
    // Lista as competições nas quais um atleta participou.
    mostrarCompeticoesParticipadasPorAtleta(docIdentidade) {
        let atleta = this.#buscarAtleta(docIdentidade);
        if (atleta !== undefined) {
            var vetObjLiteraisCompeticoes = [];
            this.#vetCompeticoes.forEach(competicao => {
                if (competicao.participantes.includes(atleta)) {
                    vetObjLiteraisCompeticoes.push({
                        nome: competicao.nome,
                        data: competicao.data,
                        local: competicao.local,
                        modalidade: competicao.obterModalidade()
                    });
                }
            });
            return vetObjLiteraisCompeticoes;
        }
        return [];
    }

    // ---------- Métodos para Competições ----------
    // Localiza uma competição pelo nome.
    #buscarCompeticao(nome) {
        return this.#vetCompeticoes.find(competicao => competicao.nome === nome);
    }

    // DTO comum a todas as competições, com a quantidade de inscritos.
    #dadosCompeticao(competicao) {
        let dados = competicao.obterDados();
        dados.qtdInscritos = competicao.participantes.length;
        dados.vagasDisponiveis = Math.max(0, dados.capacidade - dados.qtdInscritos);
        // A ficha recebe os participantes como objetos literais.
        dados.participantes = [];
        for (let atleta of competicao.participantes) {
            dados.participantes.push(this.#dadosAtleta(atleta));
        }
        return dados;
    }

    consultarCompeticao(nome) {
        let competicao = this.#buscarCompeticao(nome);
        if (competicao !== undefined) {
            return this.#dadosCompeticao(competicao);
        }
    }

    // Cria uma Maratona nova quando o nome ainda não existe.
    cadastrarMaratona(nome, local, data, distancia, capacidade, altimetria, percursoUrbano) {
        let competicao = this.#buscarCompeticao(nome);
        if (competicao === undefined) {
            this.#vetCompeticoes.push(new Maratona(nome, local, data, distancia, capacidade, altimetria, percursoUrbano));
            this.salvarLocalStorage();
            return true;
        }
        return false;
    }

    // Usa o nome anterior para localizar a prova durante uma renomeação e evitar nomes duplicados.
    editarMaratona(nome, local, data, distancia, capacidade, altimetria, percursoUrbano, nomeAnterior = nome) {
        let competicao = this.#buscarCompeticao(nomeAnterior);
        if (nome !== "" && nome !== undefined && nome !== nomeAnterior && this.#buscarCompeticao(nome) !== undefined) {
            return false;
        }
        if (competicao !== undefined && competicao.obterModalidade() === "Maratona") {
            if (capacidade !== "" && capacidade !== undefined && capacidade < Math.max(1, competicao.participantes.length)) {
                return false;
            }
            if (nome !== "" && nome !== undefined && nome !== competicao.nome) {
                competicao.nome = nome;
            }
            if (local !== "" && local !== undefined && local !== competicao.local) {
                competicao.local = local;
            }
            if (data !== "" && data !== undefined && data !== competicao.data) {
                competicao.data = data;
            }
            if (distancia !== "" && distancia !== undefined && distancia !== competicao.distancia) {
                competicao.distancia = distancia;
            }
            if (capacidade !== "" && capacidade !== undefined && capacidade !== competicao.capacidade) {
                competicao.capacidade = capacidade;
            }
            if (altimetria !== "" && altimetria !== undefined && altimetria !== competicao.altimetria) {
                competicao.altimetria = altimetria;
            }
            if (percursoUrbano !== "" && percursoUrbano !== undefined && percursoUrbano !== competicao.percursoUrbano) {
                competicao.percursoUrbano = percursoUrbano;
            }
            this.salvarLocalStorage();
            return true;
        }
        return false;
    }

    // Cria um Trail Running novo quando o nome ainda não existe.
    cadastrarTrailRunning(nome, local, data, distancia, capacidade, tipoTerreno, nivelDificuldade, checkpoints, tipoDisputa) {
        let competicao = this.#buscarCompeticao(nome);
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
        let competicao = this.#buscarCompeticao(nomeAnterior);
        if (nome !== "" && nome !== undefined && nome !== nomeAnterior && this.#buscarCompeticao(nome) !== undefined) {
            return false;
        }
        if (competicao !== undefined && competicao.obterModalidade() === "Trail Running") {
            if (capacidade !== "" && capacidade !== undefined && capacidade < Math.max(1, competicao.participantes.length)) {
                return false;
            }
            if (nome !== "" && nome !== undefined && nome !== competicao.nome) {
                competicao.nome = nome;
            }
            if (local !== "" && local !== undefined && local !== competicao.local) {
                competicao.local = local;
            }
            if (data !== "" && data !== undefined && data !== competicao.data) {
                competicao.data = data;
            }
            if (distancia !== "" && distancia !== undefined && distancia !== competicao.distancia) {
                competicao.distancia = distancia;
            }
            if (capacidade !== "" && capacidade !== undefined && capacidade !== competicao.capacidade) {
                competicao.capacidade = capacidade;
            }
            if (tipoTerreno !== "" && tipoTerreno !== undefined && tipoTerreno !== competicao.tipoTerreno) {
                competicao.tipoTerreno = tipoTerreno;
            }
            if (nivelDificuldade !== "" && nivelDificuldade !== undefined && nivelDificuldade !== competicao.nivelDificuldade) {
                competicao.nivelDificuldade = nivelDificuldade;
            }
            if (checkpoints !== "" && checkpoints !== undefined && checkpoints !== competicao.checkpoints) {
                competicao.checkpoints = checkpoints;
            }
            if (tipoDisputa !== "" && tipoDisputa !== undefined && tipoDisputa !== competicao.tipoDisputa) {
                competicao.tipoDisputa = tipoDisputa;
            }
            this.salvarLocalStorage();
            return true;
        }
        return false;
    }

    // Remove uma competição da lista em memória.
    deletarCompeticao(nome) {
        let competicao = this.#buscarCompeticao(nome);
        if (competicao !== undefined) {
            const index = this.#vetCompeticoes.indexOf(competicao);
            this.#vetCompeticoes.splice(index, 1);
            this.salvarLocalStorage();
            return true;
        }
        return false;
    }

    #podeInscrever(competicao, atleta) {
        return competicao !== undefined && atleta !== undefined && //Verifica se a competição e o atleta existem
            atleta.habilitado && //Verifica se o atleta está habilitado
            atleta.modalidade.includes(competicao.obterModalidade()) && //Verifica se a modalidade do atleta é compatível com a modalidade da competição
            competicao.participantes.length < competicao.capacidade && //Verifica se a competição ainda tem vagas disponíveis
            !competicao.participantes.includes(atleta); //Verifica se o atleta já está inscrito na competição
    }

    listarAtletasDisponiveis(nomeCompeticao) {
        let competicao = this.#buscarCompeticao(nomeCompeticao);
        let atletas = [];
        for (let atleta of this.#vetAtletas) {
            if (this.#podeInscrever(competicao, atleta)) {
                atletas.push(this.#dadosAtleta(atleta));
            }
        }
        return atletas;
    }

    // Cadastro e inscrição juntos, somente após verificar as regras.
    cadastrarNovoInscrito(nomeCompeticao, nome, data, pais, modalidade, documento) {
        let competicao = this.#buscarCompeticao(nomeCompeticao);
        if (competicao === undefined || competicao.participantes.length >= competicao.capacidade) {
            return "SEM_VAGAS";
        }
        if (modalidade !== competicao.obterModalidade()) {
            return "MODALIDADE_INCOMPATIVEL";
        }
        if (this.#buscarAtleta(documento) !== undefined) {
            return "CPF_EXISTENTE";
        }
        let atleta = new Atleta(nome, data, pais, modalidade, documento);
        if (this.#podeInscrever(competicao, atleta) && competicao.adicionarParticipante(atleta)) {
            this.#vetAtletas.push(atleta);
            this.salvarLocalStorage();
            return "SUCESSO";
        }
        return "INDISPONIVEL";
    }

    // Inscreve um atleta em uma competição, respeitando as regras do modelo.
    cadastrarAtletaEmCompeticao(nomeCompeticao, docIdentidade) {
        let competicao = this.#buscarCompeticao(nomeCompeticao);
        let atleta = this.#buscarAtleta(docIdentidade);
        if (this.#podeInscrever(competicao, atleta) && competicao.adicionarParticipante(atleta)) {
            // A gravação fica direto no if para simplificar o fluxo e só ocorre após a inclusão.
            this.salvarLocalStorage();
            return true;
        }
        return false;
    }

    // Remove a inscrição de um atleta em uma competição.
    // A ação Remover da tabela precisa atualizar o modelo e persistir a remoção.
    removerAtletaDaCompeticao(nomeCompeticao, docIdentidade) {
        let competicao = this.#buscarCompeticao(nomeCompeticao);
        let atleta = this.#buscarAtleta(docIdentidade);
        if (competicao !== undefined && competicao.removerParticipante(atleta)) {
            this.salvarLocalStorage();
            return true;
        }
        return false;
    }

    // Retorna competições filtradas pela modalidade.
    filtrarCompeticoesPorModalidade(modalidade) {
        let vetObjLiteraisCompeticoes = [];
        for (let competicao of this.#vetCompeticoes) {
            if (competicao.obterModalidade() === modalidade) {
                vetObjLiteraisCompeticoes.push(this.#dadosCompeticao(competicao));
            }
        }
        return vetObjLiteraisCompeticoes;
    }
    // Retorna competições cujo nome contém o texto pesquisado.
    filtrarCompeticoesPorNome(nome) {
        let vetObjLiteraisCompeticoes = [];
        for (let competicao of this.#vetCompeticoes) {
            if (competicao.nome.includes(nome)) {
                vetObjLiteraisCompeticoes.push(this.#dadosCompeticao(competicao));
            }
        }
        return vetObjLiteraisCompeticoes;
    }
    // Salva os vetores, inclusive quando estiverem vazios.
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
                new Atleta("Atleta 1", "1990-01-01", "Brasil", ["Maratona"], "12312312312"),
                new Atleta("Atleta 2", "1985-05-15", "Argentina", ["Trail Running"], "12312312398"),
                new Atleta("Atleta 3", "1995-03-20", "Chile", ["Maratona", "Trail Running"], "12312312309"),
                new Atleta("Atleta 4", "1992-07-10", "Uruguai", ["Maratona"], "12312312387"),
                new Atleta("Atleta 5", "1988-11-25", "Paraguai", ["Trail Running"], "12312312354")
            ];
        }

        if (localStorage.hasOwnProperty("competicoesSalvas")) {
            let strJSONVetCompeticoes = localStorage.getItem("competicoesSalvas");
            vetCompeticoesSalvas = JSON.parse(strJSONVetCompeticoes);
        }
        if (vetCompeticoesSalvas.length > 0) {
            vetCompeticoesSalvas.forEach(objLitCompeticao => {

                let participantes = [];

                for (let documento of objLitCompeticao.participantes) {
                    let atleta = this.#buscarAtleta(documento);

                    if (atleta !== undefined) {
                        participantes.push(atleta);
                    }
                }

                if (objLitCompeticao.modalidade === "Trail Running") {
                    this.#vetCompeticoes.push(new TrailRunning(
                        objLitCompeticao.nome,
                        objLitCompeticao.local,
                        objLitCompeticao.data,
                        objLitCompeticao.distancia,
                        objLitCompeticao.capacidade,
                        objLitCompeticao.tipoTerreno,
                        objLitCompeticao.nivelDificuldade,
                        objLitCompeticao.checkpoints,
                        objLitCompeticao.tipoDisputa,
                        participantes
                    ));
                }

                if (objLitCompeticao.modalidade === "Maratona") {
                    this.#vetCompeticoes.push(new Maratona(
                        objLitCompeticao.nome,
                        objLitCompeticao.local,
                        objLitCompeticao.data,
                        objLitCompeticao.distancia,
                        objLitCompeticao.capacidade,
                        objLitCompeticao.altimetria,
                        objLitCompeticao.percursoUrbano,
                        participantes
                    ));
                }
            });

        } else {
            this.#vetCompeticoes = [
                new TrailRunning("Campeonato Brasileiro", "São Paulo",
                    "2023-08-15", 42, 100, "Montanhoso",
                    "Difícil", 5, "Individual"),

                new Maratona("Campeonato Estadual", "Rio de Janeiro",
                    "2023-09-20", 42, 100, 350, true, [])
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

