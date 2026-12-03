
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
        let atletasSalvos = [];
        let competicoesSalvas = [];

        for (let atleta of this.#vetAtletas) {
            atletasSalvos.push(JSON.parse(atleta.stringify()));
        }

        // Polimorfismo: cada competição executa o stringify da sua classe.
        for (let competicao of this.#vetCompeticoes) {
            competicoesSalvas.push(JSON.parse(competicao.stringify()));
        }

        localStorage.setItem("atletasSalvos", JSON.stringify(atletasSalvos));
        localStorage.setItem("competicoesSalvas", JSON.stringify(competicoesSalvas));
    }

    carregarDados() {
        let strAtletas = localStorage.getItem("atletasSalvos");
        let strCompeticoes = localStorage.getItem("competicoesSalvas");
        this.#vetAtletas = [];
        this.#vetCompeticoes = [];

        // Dados fictícios apenas quando ainda não existe nenhum salvamento.
        if (strAtletas === null && strCompeticoes === null) {
            let atleta1 = new Atleta("Mariana Costa", "1998-04-12", "Brasil", "Maratona", "00000100001");
            let atleta2 = new Atleta("Lucas Almeida", "1995-09-20", "Brasil", "Trail Running", "00000100002");
            let atleta3 = new Atleta("Sofia Martins", "2001-02-15", "Portugal", "Maratona", "00000100003");
            let atleta4 = new Atleta("Pedro Nunes", "1999-07-08", "Brasil", "Trail Running", "00000100004");
            atleta1.adicionarModalidade("Trail Running");
            this.#vetAtletas.push(atleta1, atleta2, atleta3, atleta4);

            let maratona = new Maratona("Maratona de Vitória", "Vitória - ES", "2027-03-14", 42.195, 40, 150, true);
            let trail = new TrailRunning("Trail das Montanhas", "Santa Maria de Jetibá - ES", "2027-04-18", 21, 30, "Trilhas e montanhas", "Intermediário", 3, "Velocidade");
            let maratona2 = new Maratona("Maratona Capixaba", "Vila Velha - ES", "2027-05-23", 42.195, 60, 80, true);
            maratona.adicionarParticipante(atleta1);
            maratona.adicionarParticipante(atleta3);
            trail.adicionarParticipante(atleta2);
            this.#vetCompeticoes.push(maratona, trail, maratona2);
            this.salvarLocalStorage();
            return;
        }

        // Primeiro recria os atletas, pois as competições usam esses objetos.
        if (strAtletas !== null) {
            let atletasSalvos = JSON.parse(strAtletas);
            for (let dados of atletasSalvos) {
                // A primeira modalidade vai no construtor; as demais são adicionadas.
                let modalidades = dados.modalidade;
                if (!Array.isArray(modalidades)) {
                    modalidades = [modalidades];
                }
                // Compatibilidade com vetores de modalidades de versões antigas.
                let modalidadesSimples = [];
                for (let i = 0; i < modalidades.length; i++) {
                    if (Array.isArray(modalidades[i])) {
                        modalidades = modalidades.concat(modalidades[i]);
                    } else if (modalidades[i]) {
                        modalidadesSimples.push(modalidades[i]);
                    }
                }
                let atleta = new Atleta(dados.nome, dados.dataNascimento, dados.nacionalidade,
                    modalidadesSimples[0], dados.docIdentidade);
                for (let i = 1; i < modalidadesSimples.length; i++) {
                    atleta.adicionarModalidade(modalidadesSimples[i]);
                }
                if (dados.habilitado === false) {
                    atleta.habilitado = false;
                }
                this.#vetAtletas.push(atleta);
            }
        }

        // Depois recria as competições e recupera os participantes pelo documento.
        if (strCompeticoes !== null) {
            let competicoesSalvas = JSON.parse(strCompeticoes);
            for (let dados of competicoesSalvas) {
                let participantes = [];
                if (dados.participantes) {
                    for (let registro of dados.participantes) {
                        // O stringify de Competicao salva cada participante como texto JSON.
                        if (typeof registro === "string") {
                            registro = JSON.parse(registro);
                        }
                        let atleta = this.consultarAtleta(registro.docIdentidade);
                        if (atleta !== undefined && !participantes.includes(atleta)) {
                            participantes.push(atleta);
                        }
                    }
                }

                let competicao;
                if (dados.modalidade === "Trail Running" ||
                    (dados.modalidade == null && ("tipoTerreno" in dados || "nivelDificuldade" in dados ||
                        "checkpoints" in dados || "tipoDisputa" in dados))) {
                    competicao = new TrailRunning(dados.nome, dados.local, dados.data, dados.distancia,
                        dados.capacidade, dados.tipoTerreno, dados.nivelDificuldade,
                        dados.checkpoints, dados.tipoDisputa, participantes);
                } else {
                    competicao = new Maratona(dados.nome, dados.local, dados.data, dados.distancia,
                        dados.capacidade, dados.altimetria, dados.percursoUrbano, participantes);
                }
                this.#vetCompeticoes.push(competicao);
            }
        }
    }
}

/* -------------- Testes do localStorage --------------
const controller = new CompeticaoController();
controller.cadastrarAtleta("Atleta 3", "1995-03-20", "Chile", ["Maratona", "Trail Running"], "111222333");
controller.cadastrarMaratona("Competição 3", "Local 3", "2023-12-20", 10, 200, 100, false); 
controller.salvarLocalStorage();
*/
