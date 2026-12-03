import { CompeticaoController } from './CompeticaoController.js';

const controller = new CompeticaoController();
const modalidades = ["Maratona", "Trail Running"];
// Atalho para buscar um elemento pelo ID, sem repetir document.getElementById.
function campo(id) {
    return document.getElementById(id);
}

// ---------- Elementos da tela ----------
const abas = document.querySelectorAll(".abas button");
const navegacao = document.getElementById("navegacao");
const lista = document.getElementById("lista");
const relatorio = document.getElementById("relatorio");
const linhasRelatorio = document.getElementById("linhasRelatorio");
const totalVagas = document.getElementById("totalVagas");
const totalDisponiveis = document.getElementById("totalDisponiveis");
const totalOcupadas = document.getElementById("totalOcupadas");
const inPesquisa = document.getElementById("inPesquisa");
const slModalidades = document.getElementById("slModalidades");
const cards = document.getElementById("cards");
const modeloCard = document.getElementById("modeloCard");
const btnAdicionar = document.getElementById("btnAdicionar");
const cardAdicionar = document.getElementById("cardAdicionar");
const textoCardAdicionar = document.getElementById("textoCardAdicionar");
const semResultados = document.getElementById("semResultados");
const sucessoCadastro = document.getElementById("sucessoCadastro");

const perfilCompeticao = document.getElementById("perfilCompeticao");
const tituloPerfil = document.getElementById("tituloPerfil");
const mensagemPerfil = document.getElementById("mensagemPerfil");
const btnEditarCompeticao = document.getElementById("editarCompeticao");
const btnInscrever = document.getElementById("btnInscrever");
const avisoInscricao = document.getElementById("avisoInscricao");
const formInscricao = document.getElementById("formInscricao");
const modalInscricao = document.getElementById("modalInscricao");
const pesquisaInscritos = document.getElementById("pesquisaInscritos");
const linhasInscritos = document.getElementById("linhasInscritos");
const modeloInscrito = document.getElementById("modeloInscrito");

const perfilAtleta = document.getElementById("perfilAtleta");
const tituloPerfilAtleta = document.getElementById("tituloPerfilAtleta");
const btnVoltarDoPerfilAtleta = document.getElementById("voltarDoPerfilAtleta");
const btnEditarAtleta = document.getElementById("editarAtleta");
const competicoesDoAtleta = document.getElementById("competicoesDoAtleta");
const modeloCompeticaoDoAtleta = document.getElementById("modeloCompeticaoDoAtleta");
const mensagemPerfilAtleta = document.getElementById("mensagemPerfilAtleta");

const cadastroCompeticao = document.getElementById("cadastroCompeticao");
const formCompeticao = document.getElementById("formCompeticao");
const nomeCompeticao = document.getElementById("nomeCompeticao");
const dataCompeticao = document.getElementById("dataCompeticao");
const localCompeticao = document.getElementById("localCompeticao");
const modalidadeCompeticao = document.getElementById("modalidadeCompeticao");
const vagasCompeticao = document.getElementById("vagasCompeticao");
const erroCadastro = document.getElementById("erroCadastro");

const cadastroAtleta = document.getElementById("cadastroAtleta");
const formAtleta = document.getElementById("formAtleta");
const nomeAtleta = document.getElementById("nomeAtleta");
const nascimentoAtleta = document.getElementById("nascimentoAtleta");
const paisAtleta = document.getElementById("paisAtleta");
const modalidadeAtleta = document.getElementById("modalidadeAtleta");
const erroCadastroAtleta = document.getElementById("erroCadastroAtleta");

let abaAtual;
let competicaoAberta;
let tipoCompeticaoAberta;
let atletaAberto;
let atletaSelecionado;

// ---------- Listagens e relatório ----------
function criarCardsCompeticao() {
    let modalidade = slModalidades.value;
    let busca = normalizar(inPesquisa.value);
    let competicoes = controller.filtrarCompeticoesPorNome("");
    if (modalidade !== "") {
        competicoes = controller.filtrarCompeticoesPorModalidade(modalidade);
    }
    // Limpa a listagem e monta novamente os cards que passam pelo filtro.
    cards.innerHTML = "";
    let quantidade = 0;
    for (let dados of competicoes) {
        if (normalizar(dados.nome).includes(busca) || normalizar(dados.local).includes(busca)) {
            let competicao = controller.consultarCompeticao(dados.nome);
            let inscritos = competicao.participantes.length;
            let vagas = Math.max(0, dados.capacidade - inscritos);
            // Copia o modelo de card que já existe no HTML.
            let card = modeloCard.content.firstElementChild.cloneNode(true);
            card.querySelector("h2").textContent = dados.nome;
            card.querySelector(".card-etiqueta").textContent = dados.modalidade;
            let unidade = " vagas";
            if (vagas === 1) unidade = " vaga";
            card.querySelector(".card-resumo").textContent = inscritos + "/" + dados.capacidade + " inscritos (" + vagas + unidade + ")";
            card.querySelector(".card-primeira-info").textContent = "Data: " + formatarData(dados.data);
            card.querySelector(".card-segunda-info").textContent = "Local: " + dados.local;
            let botao = card.querySelector("button");
            botao.textContent = "Gerenciar inscritos";
            botao.setAttribute("aria-label", "Gerenciar inscritos em " + dados.nome);
            botao.addEventListener("click", () => {
                abrirPerfilCompeticao(dados.nome, dados.modalidade);
            });
            cards.appendChild(card);
            quantidade++;
        }
    }
    cards.appendChild(cardAdicionar);
    semResultados.hidden = quantidade > 0;
    if (busca || modalidade) {
        semResultados.textContent = "Nenhuma competição encontrada.";
    } else {
        semResultados.textContent = "Nenhuma competição cadastrada.";
    }
}

function criarCardsAtletas() {
    let busca = normalizar(inPesquisa.value);
    let modalidade = slModalidades.value;
    let atletas = controller.listarAtletas();
    cards.innerHTML = "";
    let quantidade = 0;
    for (let atleta of atletas) {
        if (modalidade !== "" && !modalidadesDoAtleta(atleta).includes(modalidade)) {
            continue;
        }
        if (normalizar(atleta.nome).includes(busca) || normalizar(atleta.nacionalidade).includes(busca)) {
            let card = modeloCard.content.firstElementChild.cloneNode(true);
            card.classList.add("card-atleta");
            card.querySelector(".card-iniciais").textContent = iniciaisDoNome(atleta.nome);
            card.querySelector(".card-iniciais").hidden = false;
            card.querySelector("h2").textContent = atleta.nome;
            card.querySelector(".card-etiqueta").textContent = textoModalidades(atleta);
            card.querySelector(".card-primeira-info").textContent = "Idade: " + textoIdade(atleta.idade);
            card.querySelector(".card-segunda-info").textContent = "Nacionalidade: " + atleta.nacionalidade;
            card.querySelector(".card-resumo").hidden = true;
            let botao = card.querySelector("button");
            botao.textContent = "Ver ficha";
            botao.setAttribute("aria-label", "Ver ficha de " + atleta.nome);
            botao.addEventListener("click", () => {
                abrirPerfilAtleta(atleta.docIdentidade);
            });
            cards.appendChild(card);
            quantidade++;
        }
    }
    cards.appendChild(cardAdicionar);
    semResultados.hidden = quantidade > 0;
    if (busca || modalidade) {
        semResultados.textContent = "Nenhum atleta encontrado.";
    } else {
        semResultados.textContent = "Nenhum atleta para exibir.";
    }
}

function criarRelatorio() {
    linhasRelatorio.innerHTML = "";
    let somaVagas = 0;
    let somaDisponiveis = 0;
    let somaOcupadas = 0;

    for (const dados of controller.filtrarCompeticoesPorNome("")) {
        const competicao = controller.consultarCompeticao(dados.nome);
        const vagas = dados.capacidade;
        const ocupadas = competicao.participantes.length;
        const disponiveis = Math.max(0, vagas - ocupadas);

        const linha = document.createElement("tr");
        const nome = document.createElement("th");
        nome.scope = "row";
        nome.textContent = dados.nome;
        linha.appendChild(nome);
        for (const valor of [vagas, disponiveis, ocupadas]) {
            linha.insertCell().textContent = String(valor);
        }
        linhasRelatorio.appendChild(linha);

        somaVagas += vagas;
        somaDisponiveis += disponiveis;
        somaOcupadas += ocupadas;
    }

    totalVagas.textContent = String(somaVagas);
    totalDisponiveis.textContent = String(somaDisponiveis);
    totalOcupadas.textContent = String(somaOcupadas);
}

function mostrarAba(aba) {
    for (let botao of abas) {
        botao.setAttribute("aria-pressed", botao.dataset.aba === aba);
    }
    if (abaAtual !== aba) {
        inPesquisa.value = "";
        slModalidades.value = "";
    }
    abaAtual = aba;
    competicaoAberta = undefined;
    atletaAberto = undefined;
    sucessoCadastro.hidden = true;
    if (aba === "relatorio") {
        criarRelatorio();
        mostrarTela(relatorio);
    } else {
        if (aba === "atletas") {
            inPesquisa.placeholder = "Buscar atleta ou nacionalidade...";
            btnAdicionar.textContent = "+ Adicionar Atleta";
            textoCardAdicionar.textContent = "Adicionar Atleta";
            lista.setAttribute("aria-label", "Atletas");
        } else {
            inPesquisa.placeholder = "Buscar competição ou local...";
            btnAdicionar.textContent = "+ Adicionar Competição";
            textoCardAdicionar.textContent = "Adicionar Competição";
            lista.setAttribute("aria-label", "Competições");
        }
        inPesquisa.setAttribute("aria-label", inPesquisa.placeholder);
        preencherOpcoes(slModalidades, modalidades, "Todas as modalidades", slModalidades.value);
        atualizarCards();
        mostrarTela(lista);
    }
}

function atualizarCards() {
    sucessoCadastro.hidden = true;
    if (abaAtual === "atletas") {
        criarCardsAtletas();
    } else if (abaAtual === "competicoes") {
        criarCardsCompeticao();
    }
}

// ---------- Funções auxiliares ----------
function normalizar(texto) {
    if (!texto) return "";
    // A normalização permite pesquisar nomes com ou sem acentos.
    return texto.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function modalidadesDoAtleta(atleta) {
    let lista = [];
    let modalidadesAtleta = atleta.modalidade;
    for (let i = 0; i < modalidadesAtleta.length; i++) {
        if (Array.isArray(modalidadesAtleta[i])) {
            modalidadesAtleta = modalidadesAtleta.concat(modalidadesAtleta[i]);
        } else if (modalidadesAtleta[i]) {
            lista.push(modalidadesAtleta[i]);
        }
    }
    return lista;
}

function textoModalidades(atleta) {
    let lista = modalidadesDoAtleta(atleta);
    if (lista.length === 0) {
        return "Sem modalidade";
    }
    return lista.join(", ");
}

function preencherOpcoes(select, opcoes, rotuloVazio, selecionada) {
    select.innerHTML = "";
    if (rotuloVazio) {
        select.appendChild(new Option(rotuloVazio, ""));
    }
    for (let opcao of opcoes) {
        select.appendChild(new Option(opcao, opcao));
    }
    if (opcoes.includes(selecionada) || selecionada === "" && rotuloVazio) {
        select.value = selecionada;
    }
}

function iniciaisDoNome(nome) {
    let partes = nome.trim().split(" ");
    let iniciais = partes[0].charAt(0);
    if (partes.length > 1) {
        iniciais += partes[partes.length - 1].charAt(0);
    }
    return iniciais.toUpperCase();
}

function textoIdade(idade) {
    if (idade == null || idade < 0) {
        return "não informada";
    }
    if (idade === 1) return "1 ano";
    return idade + " anos";
}

function dataISO(data = "") {
    if (!data) return "";
    if (data.includes("/")) {
        let partes = data.split("/");
        return partes[2] + "-" + partes[1] + "-" + partes[0];
    }
    return data;
}

function formatarData(data) {
    if (!data) {
        return "Não informada";
    }
    let partes = dataISO(data).split("-");
    if (partes.length === 3) {
        return partes[2] + "/" + partes[1] + "/" + partes[0];
    }
    return data;
}

function hojeISO() {
    let hoje = new Date();
    let mes = hoje.getMonth() + 1;
    let dia = hoje.getDate();
    if (mes < 10) mes = "0" + mes;
    if (dia < 10) dia = "0" + dia;
    return hoje.getFullYear() + "-" + mes + "-" + dia;
}

// CPF deve conter exatamente 11 caracteres, todos numéricos.
function cpfValido(documento) {
    if (documento.length !== 11) {
        return false;
    }
    for (let digito of documento) {
        if (digito < "0" || digito > "9") {
            return false;
        }
    }
    return true;
}

// O input de data entrega o valor no formato ano-mês-dia.
function nascimentoValido(data) {
    return data !== "" && data <= hojeISO();
}

function diasAte(data) {
    return (Date.parse(dataISO(data)) - Date.parse(hojeISO())) / 86400000;
}

// Deixa visível apenas a seção desejada.
function mostrarTela(tela, foco) {
    for (const secao of [lista, relatorio, perfilCompeticao, perfilAtleta, cadastroCompeticao, cadastroAtleta]) {
        secao.hidden = secao !== tela;
    }
    navegacao.hidden = tela !== lista && tela !== relatorio;
    if (foco !== undefined) {
        foco.focus();
    }
}

function exibirMensagem(elemento, texto) {
    elemento.textContent = texto;
    elemento.hidden = !texto;
}

function atualizarContadores() {
    const competicoes = controller.filtrarCompeticoesPorNome("").length;
    const atletas = controller.listarAtletas().length;
    campo("totalCompeticoes").textContent = competicoes + (competicoes === 1 ? " competição" : " competições");
    campo("totalAtletas").textContent = atletas + (atletas === 1 ? " atleta" : " atletas");
}

function voltarParaLista(aviso = "") {
    mostrarAba(abaAtual);
    exibirMensagem(sucessoCadastro, aviso);
    btnAdicionar.focus();
}

// Recebe true ou false do Controller; não recebe mais uma função.
function executarOperacao(resultado, saida, erro) {
    if (resultado) {
        atualizarContadores();
        return true;
    }

    exibirMensagem(saida, erro);
    return false;
}

// ---------- Perfis ----------
function abrirPerfilCompeticao(nome, modalidade) {
    competicaoAberta = nome;
    tipoCompeticaoAberta = modalidade;
    pesquisaInscritos.value = "";
    atualizarPerfilCompeticao();
}

function atualizarPerfilCompeticao(aviso = "") {
    const competicao = controller.consultarCompeticao(competicaoAberta);
    const inscritos = competicao.participantes.length;
    const capacidade = competicao.capacidade;
    const detalhes = [formatarData(competicao.data), competicao.local, tipoCompeticaoAberta];
    if (competicao.distancia != null) {
        detalhes.push(`${competicao.distancia} km`);
    }
    if (tipoCompeticaoAberta === "Maratona") {
        if (competicao.altimetria != null) detalhes.push(`Altimetria: ${competicao.altimetria} m`);
        if (typeof competicao.percursoUrbano === "boolean") {
            detalhes.push(competicao.percursoUrbano ? "Percurso urbano" : "Percurso não urbano");
        }
    } else {
        if (competicao.tipoTerreno) detalhes.push(`Terreno: ${competicao.tipoTerreno}`);
        if (competicao.nivelDificuldade) detalhes.push(`Dificuldade: ${competicao.nivelDificuldade}`);
        if (competicao.checkpoints != null) detalhes.push(`Checkpoints: ${competicao.checkpoints}`);
        if (competicao.tipoDisputa) detalhes.push(`Disputa: ${competicao.tipoDisputa}`);
    }

    tituloPerfil.textContent = competicao.nome;
    campo("informacoesPerfil").textContent = detalhes.join(" · ");
    campo("vagasPerfil").textContent = `${inscritos}/${capacidade}`;
    campo("textoVagasPerfil").textContent = "Vagas ocupadas";
    const dias = diasAte(competicao.data);
    if (!isNaN(dias)) {
        campo("diasPerfil").textContent = Math.max(0, dias);
    } else {
        campo("diasPerfil").textContent = "—";
    }
    btnInscrever.disabled = inscritos >= capacidade;
    exibirMensagem(avisoInscricao, btnInscrever.disabled ? "Todas as vagas estão ocupadas." : "");
    exibirMensagem(mensagemPerfil, aviso);
    mostrarInscritos();
    mostrarTela(perfilCompeticao, tituloPerfil);
}

function mostrarInscritos() {
    let pesquisa = normalizar(pesquisaInscritos.value);
    let inscritos = controller.consultarCompeticao(competicaoAberta).participantes;
    linhasInscritos.innerHTML = "";
    for (let atleta of inscritos) {
        if (normalizar(atleta.nome).includes(pesquisa)) {
            let linha = modeloInscrito.content.firstElementChild.cloneNode(true);
            let celulas = linha.querySelectorAll("td");
            linha.querySelector("th").textContent = atleta.nome;
            celulas[0].textContent = textoIdade(controller.calcularIdade(atleta.dataNascimento));
            celulas[1].textContent = atleta.nacionalidade;
            celulas[2].textContent = textoModalidades(atleta);
            linha.querySelector(".ficha-inscrito").addEventListener("click", () => {
                abrirPerfilAtleta(atleta.docIdentidade);
            });
            linha.querySelector(".remover-inscrito").addEventListener("click", () => {
                removerInscricao(atleta);
            });
            linhasInscritos.appendChild(linha);
        }
    }
    if (linhasInscritos.children.length === 0) {
        let linha = document.createElement("tr");
        let celula = document.createElement("td");
        celula.colSpan = 5;
        celula.textContent = "Nenhum atleta inscrito encontrado.";
        linha.appendChild(celula);
        linhasInscritos.appendChild(linha);
    }
}

function abrirPerfilAtleta(documento, aviso = "") {
    atletaAberto = documento;
    const atleta = controller.consultarAtleta(documento);
    campo("nomePerfilAtleta").textContent = atleta.nome;
    campo("documentoPerfilAtleta").textContent = atleta.docIdentidade;
    campo("nascimentoPerfilAtleta").textContent = formatarData(atleta.dataNascimento);
    campo("paisPerfilAtleta").textContent = atleta.nacionalidade;
    campo("modalidadePerfilAtleta").textContent = textoModalidades(atleta);
    campo("iniciaisPerfilAtleta").textContent = iniciaisDoNome(atleta.nome);
    btnVoltarDoPerfilAtleta.textContent = competicaoAberta ? "← Voltar para Competição" : "← Voltar para Atletas";
    btnEditarAtleta.hidden = !atleta.habilitado;
    campo("excluirAtleta").hidden = !atleta.habilitado;

    const competicoes = controller.mostrarCompeticoesParticipadasPorAtleta(documento);
    competicoesDoAtleta.innerHTML = "";
    for (let competicao of competicoes) {
        const item = modeloCompeticaoDoAtleta.content.firstElementChild.cloneNode(true);
        item.querySelector("strong").textContent = competicao.nome;
        item.querySelector("p").textContent =
            [formatarData(competicao.data), competicao.local, competicao.modalidade].join(" · ");
        item.querySelector(".status-competicao-atleta").textContent = diasAte(competicao.data) < 0
            ? "Participou" : "Inscrito";
        competicoesDoAtleta.appendChild(item);
    }
    campo("semCompeticoesAtleta").hidden = competicoes.length > 0;
    exibirMensagem(mensagemPerfilAtleta, atleta.habilitado ? aviso : "Atleta inativo.");
    mostrarTela(perfilAtleta, tituloPerfilAtleta);
}

function voltarDoPerfilAtleta(aviso = "") {
    atletaAberto = undefined;
    if (competicaoAberta) {
        atualizarPerfilCompeticao(aviso);
    } else {
        voltarParaLista(aviso);
    }
}

function excluirCompeticao() {
    if (window.confirm(`Excluir ${competicaoAberta} e suas inscrições?`) &&
        executarOperacao(controller.deletarCompeticao(competicaoAberta),
            mensagemPerfil, "Não foi possível excluir esta competição.")) {
        voltarParaLista("Competição excluída.");
    }
}

function excluirAtleta() {
    const atleta = controller.consultarAtleta(atletaAberto);
    if (window.confirm(`Excluir ${atleta.nome} da lista de atletas ativos? As inscrições existentes serão mantidas.`) &&
        executarOperacao(controller.excluirAtleta(atletaAberto),
            mensagemPerfilAtleta, "Não foi possível excluir este atleta.")) {
        voltarDoPerfilAtleta("Atleta excluído.");
    }
}

// ---------- Cadastro e edição ----------
function alternarCamposCompeticao() {
    let maratona = modalidadeCompeticao.value === "Maratona";
    let grupoMaratona = campo("camposMaratona");
    let grupoTrail = campo("camposTrailRunning");
    grupoMaratona.hidden = !maratona;
    grupoTrail.hidden = maratona;
    for (let elemento of grupoMaratona.querySelectorAll("input, select")) {
        elemento.disabled = !maratona;
    }
    for (let elemento of grupoTrail.querySelectorAll("input, select")) {
        elemento.disabled = maratona;
    }
}

function abrirCadastroCompeticao() {
    formCompeticao.reset();
    const anterior = controller.consultarCompeticao(competicaoAberta);
    preencherOpcoes(modalidadeCompeticao, modalidades, "", anterior ? tipoCompeticaoAberta : "Maratona");
    modalidadeCompeticao.disabled = Boolean(anterior);
    campo("tituloCadastro").textContent = anterior ? "Editar Competição" : "Competição";
    campo("voltarCompeticoes").textContent = anterior ? "← Voltar para o Perfil" : "← Voltar para Competições";
    vagasCompeticao.min = 1;
    campo("distanciaCompeticao").required = false;
    campo("checkpointsCompeticao").required = false;
    if (anterior !== undefined) {
        vagasCompeticao.min = Math.max(1, anterior.participantes.length);
        campo("distanciaCompeticao").required = anterior.distancia != null;
        campo("checkpointsCompeticao").required = anterior.checkpoints != null;
    }
    exibirMensagem(erroCadastro, "");

    if (anterior) {
        nomeCompeticao.value = anterior.nome;
        localCompeticao.value = anterior.local;
        dataCompeticao.value = dataISO(anterior.data);
        vagasCompeticao.value = valorCampo(anterior.capacidade);
        campo("distanciaCompeticao").value = valorCampo(anterior.distancia);
        campo("altimetriaCompeticao").value = valorCampo(anterior.altimetria);
        campo("percursoUrbano").value = "";
        if (anterior.percursoUrbano === true) campo("percursoUrbano").value = "sim";
        if (anterior.percursoUrbano === false) campo("percursoUrbano").value = "nao";
        campo("tipoTerreno").value = valorCampo(anterior.tipoTerreno);
        campo("nivelDificuldade").value = valorCampo(anterior.nivelDificuldade);
        campo("checkpointsCompeticao").value = valorCampo(anterior.checkpoints);
        campo("tipoDisputa").value = valorCampo(anterior.tipoDisputa);
    }
    alternarCamposCompeticao();
    mostrarTela(cadastroCompeticao, nomeCompeticao);
}

function valorCampo(valor) {
    if (valor == null) {
        return "";
    }
    return valor;
}

function lerNumero(id) {
    let valor = campo(id).value;
    if (valor === "") {
        return undefined;
    }
    return Number(valor);
}

function salvarCompeticao(evento) {
    evento.preventDefault();
    let nome = nomeCompeticao.value.trim();
    let local = localCompeticao.value.trim();
    let data = dataCompeticao.value;
    let distancia = lerNumero("distanciaCompeticao");
    let capacidade = Number(vagasCompeticao.value);
    let anterior = controller.consultarCompeticao(competicaoAberta);
    let minimo = 1;
    if (anterior !== undefined) {
        minimo = Math.max(1, anterior.participantes.length);
    }
    if (!nome || !local || !data || capacidade < minimo) {
        exibirMensagem(erroCadastro, "Preencha o nome, o local, a data e um total de vagas válido.");
        return;
    }
    let resultado = false;
    switch (modalidadeCompeticao.value) {
        case "Maratona":
            let altimetria = lerNumero("altimetriaCompeticao");
            let percurso;
            if (campo("percursoUrbano").value === "sim") percurso = true;
            if (campo("percursoUrbano").value === "nao") percurso = false;
            if (anterior !== undefined) {
                resultado = controller.editarMaratona(nome, local, data, distancia, capacidade, altimetria, percurso, competicaoAberta);
            } else {
                resultado = controller.cadastrarMaratona(nome, local, data, distancia, capacidade, altimetria, percurso);
            }
            break;
        case "Trail Running":
            let terreno = campo("tipoTerreno").value.trim();
            let dificuldade = campo("nivelDificuldade").value.trim();
            let checkpoints = lerNumero("checkpointsCompeticao");
            let disputa = campo("tipoDisputa").value.trim();
            if (anterior !== undefined) {
                resultado = controller.editarTrailRunning(nome, local, data, distancia, capacidade, terreno, dificuldade, checkpoints, disputa, competicaoAberta);
            } else {
                resultado = controller.cadastrarTrailRunning(nome, local, data, distancia, capacidade, terreno, dificuldade, checkpoints, disputa);
            }
            break;
        default:
            exibirMensagem(erroCadastro, "Selecione a modalidade da competição.");
            return;
    }
    if (resultado) {
        atualizarContadores();
        if (anterior !== undefined) {
            competicaoAberta = nome;
            atualizarPerfilCompeticao("Competição atualizada.");
        } else {
            inPesquisa.value = "";
            slModalidades.value = "";
            voltarParaLista("Competição cadastrada.");
        }
    } else {
        exibirMensagem(erroCadastro, "Já existe uma competição com esse nome.");
    }
}

function abrirCadastroAtleta() {
    formAtleta.reset();
    const anterior = controller.consultarAtleta(atletaAberto);
    const documento = campo("documentoAtleta");
    documento.readOnly = Boolean(anterior);
    nascimentoAtleta.max = hojeISO();
    nascimentoAtleta.required = true;
    modalidadeAtleta.required = !anterior;
    campo("tituloCadastroAtleta").textContent = anterior ? "Editar Atleta" : "Atleta";
    campo("voltarAtletas").textContent = anterior ? "← Voltar para a Ficha" : "← Voltar para Atletas";
    campo("rotuloModalidadeAtleta").textContent = anterior ? "Adicionar modalidade" : "Modalidade";
    const existentes = anterior ? modalidadesDoAtleta(anterior) : [];
    let opcoes = [];
    for (let modalidade of modalidades) {
        if (!existentes.includes(modalidade)) {
            opcoes.push(modalidade);
        }
    }
    preencherOpcoes(modalidadeAtleta, opcoes,
        anterior ? "Manter modalidades atuais" : "Selecione uma modalidade");
    exibirMensagem(erroCadastroAtleta, "");

    if (anterior) {
        documento.value = anterior.docIdentidade;
        nomeAtleta.value = anterior.nome;
        nascimentoAtleta.value = dataISO(anterior.dataNascimento);
        paisAtleta.value = anterior.nacionalidade;
    }
    mostrarTela(cadastroAtleta, nomeAtleta);
}

function salvarAtleta(evento) {
    evento.preventDefault();
    const documento = campo("documentoAtleta").value.trim();
    const nome = nomeAtleta.value.trim();
    const pais = paisAtleta.value.trim();
    const data = nascimentoAtleta.value;
    const modalidade = modalidadeAtleta.value;
    const editando = atletaAberto !== undefined;
    if (!documento || !nome || !pais || !data || (!editando && !modalidade)) {
        exibirMensagem(erroCadastroAtleta, "Preencha os campos obrigatórios do atleta.");
        return;
    }

    // Na edição, o documento antigo é somente leitura e não é recadastrado.
    if (!editando && !cpfValido(documento)) {
        exibirMensagem(erroCadastroAtleta, "O CPF deve conter exatamente 11 dígitos, sem pontos ou traços.");
        return;
    }
    if (!nascimentoValido(data)) {
        exibirMensagem(erroCadastroAtleta, "A data de nascimento não pode ser posterior à data atual.");
        return;
    }

    let resultado;
    if (editando) {
        resultado = controller.atualizarAtleta(atletaAberto, nome, data, pais, modalidade);
    } else {
        resultado = controller.cadastrarAtleta(nome, data, pais, modalidade, documento);
    }
    if (executarOperacao(resultado, erroCadastroAtleta, "Já existe um atleta com esse documento.")) {
        if (editando) {
            abrirPerfilAtleta(atletaAberto, "Atleta atualizado.");
        } else {
            inPesquisa.value = slModalidades.value = "";
            voltarParaLista("Atleta cadastrado.");
        }
    }
}

function abrirCadastro() {
    if (abaAtual === "atletas") {
        abrirCadastroAtleta();
    } else {
        abrirCadastroCompeticao();
    }
}

// ---------- Inscrições ----------
function buscarAtletasParaInscricao() {
    let busca = normalizar(campo("buscaAtletaInscricao").value);
    let competicao = controller.consultarCompeticao(competicaoAberta);
    let inscritos = competicao.participantes;
    // Apenas atletas da modalidade da competição podem ser oferecidos.
    let atletas = controller.listarAtletas().filter(atleta =>
        modalidadesDoAtleta(atleta).includes(tipoCompeticaoAberta));
    let listaAtletas = campo("resultadosAtletaInscricao");
    let confirmar = campo("confirmarInscricao");
    let mensagemBusca = campo("mensagemBuscaAtleta");
    listaAtletas.innerHTML = "";
    atletaSelecionado = undefined;
    confirmar.disabled = true;
    exibirMensagem(campo("erroInscricao"), "");
    // Compara os documentos para não oferecer um atleta já inscrito.
    for (let atleta of atletas) {
        let jaInscrito = false;
        for (let inscrito of inscritos) {
            if (inscrito.docIdentidade === atleta.docIdentidade) {
                jaInscrito = true;
            }
        }
        if (!jaInscrito && normalizar(atleta.nome).includes(busca)) {
            let item = document.createElement("li");
            let botao = document.createElement("button");
            let nome = document.createElement("strong");
            let detalhes = document.createElement("span");
            item.className = "resultado-atleta-inscricao";
            botao.type = "button";
            botao.setAttribute("aria-pressed", "false");
            nome.textContent = atleta.nome;
            detalhes.textContent = atleta.docIdentidade + " · " + textoModalidades(atleta);
            botao.appendChild(nome);
            botao.appendChild(detalhes);
            botao.addEventListener("click", () => {
                atletaSelecionado = atleta.docIdentidade;
                confirmar.disabled = false;
                for (let opcao of listaAtletas.querySelectorAll("button")) {
                    opcao.setAttribute("aria-pressed", opcao === botao);
                }
                exibirMensagem(mensagemBusca, "Selecionado: " + atleta.nome);
            });
            item.appendChild(botao);
            listaAtletas.appendChild(item);
        }
    }
    listaAtletas.hidden = listaAtletas.children.length === 0;
    if (listaAtletas.hidden) {
        exibirMensagem(mensagemBusca, "Nenhum atleta disponível da modalidade " + tipoCompeticaoAberta + ".");
    } else {
        exibirMensagem(mensagemBusca, "");
    }
}

function mostrarOpcaoInscricao(novoAtleta) {
    formInscricao.hidden = novoAtleta;
    campo("formNovoInscrito").hidden = !novoAtleta;
    campo("opcaoAtletaCadastrado").setAttribute("aria-pressed", String(!novoAtleta));
    campo("opcaoNovoAtleta").setAttribute("aria-pressed", String(novoAtleta));
    exibirMensagem(campo("erroInscricao"), "");
    if (!novoAtleta) {
        buscarAtletasParaInscricao();
    }
    campo(novoAtleta ? "documentoNovoInscrito" : "buscaAtletaInscricao").focus();
}

function abrirInscricao() {
    formInscricao.reset();
    campo("formNovoInscrito").reset();
    campo("nascimentoNovoInscrito").max = hojeISO();
    // Um novo inscrito deve ser cadastrado na modalidade da competição.
    preencherOpcoes(campo("modalidadeNovoInscrito"), [tipoCompeticaoAberta], "", tipoCompeticaoAberta);
    modalInscricao.showModal();
    mostrarOpcaoInscricao(false);
}

function confirmarInscricao(documento, mensagemErro) {
    let atleta = controller.consultarAtleta(documento);
    if (atleta === undefined || !atleta.habilitado) {
        exibirMensagem(campo("erroInscricao"), "Atleta indisponível para inscrição.");
        return;
    }
    if (!modalidadesDoAtleta(atleta).includes(tipoCompeticaoAberta)) {
        exibirMensagem(campo("erroInscricao"), "A modalidade do atleta deve ser compatível com a competição.");
        return;
    }
    if (executarOperacao(controller.cadastrarAtletaEmCompeticao(competicaoAberta, documento),
        campo("erroInscricao"), mensagemErro)) {
        modalInscricao.close();
        pesquisaInscritos.value = "";
        atualizarPerfilCompeticao("Atleta inscrito.");
    }
}

function salvarNovoInscrito(evento) {
    evento.preventDefault();
    const documento = campo("documentoNovoInscrito").value.trim();
    const nome = campo("nomeNovoInscrito").value.trim();
    const pais = campo("paisNovoInscrito").value.trim();
    const data = campo("nascimentoNovoInscrito").value;
    const modalidade = campo("modalidadeNovoInscrito").value;
    const erro = campo("erroInscricao");
    const prova = controller.consultarCompeticao(competicaoAberta);
    if (!documento || !nome || !pais || !data || !modalidade) {
        exibirMensagem(erro, "Preencha os dados do novo atleta.");
        return;
    }
    if (!cpfValido(documento)) {
        exibirMensagem(erro, "O CPF deve conter exatamente 11 dígitos, sem pontos ou traços.");
        return;
    }
    if (!nascimentoValido(data)) {
        exibirMensagem(erro, "A data de nascimento não pode ser posterior à data atual.");
        return;
    }
    if (modalidade !== tipoCompeticaoAberta) {
        exibirMensagem(erro, "A modalidade do atleta deve ser compatível com a competição.");
        return;
    }
    if (prova.participantes.length >= prova.capacidade) {
        exibirMensagem(erro, "A competição está sem vagas.");
        return;
    }
    if (executarOperacao(controller.cadastrarAtleta(nome, data, pais, modalidade, documento),
        erro, "Já existe um atleta com esse documento. Use a opção Atleta Cadastrado.")) {
        confirmarInscricao(documento, "O atleta foi cadastrado. Use Atleta Cadastrado para inscrevê-lo.");
    }
}

function removerInscricao(atleta) {
    if (window.confirm(`Remover a inscrição de ${atleta.nome}?`) &&
        executarOperacao(controller.removerAtletaDaCompeticao(competicaoAberta, atleta.docIdentidade),
            mensagemPerfil, "Não foi possível remover esta inscrição.")) {
        atualizarPerfilCompeticao("Inscrição removida.");
    }
}

// ---------- Eventos ----------
for (const botao of abas) {
    botao.addEventListener("click", () => { mostrarAba(botao.dataset.aba); });
}
inPesquisa.addEventListener("input", atualizarCards);
slModalidades.addEventListener("change", atualizarCards);
btnAdicionar.addEventListener("click", abrirCadastro);
cardAdicionar.addEventListener("click", abrirCadastro);
campo("voltarDoPerfil").addEventListener("click", () => { voltarParaLista(); });
btnVoltarDoPerfilAtleta.addEventListener("click", () => { voltarDoPerfilAtleta(); });
btnEditarCompeticao.addEventListener("click", abrirCadastroCompeticao);
btnEditarAtleta.addEventListener("click", abrirCadastroAtleta);
campo("excluirCompeticao").addEventListener("click", excluirCompeticao);
campo("excluirAtleta").addEventListener("click", excluirAtleta);

campo("voltarCompeticoes").addEventListener("click", () => {
    if (competicaoAberta) atualizarPerfilCompeticao();
    else voltarParaLista();
});
campo("voltarAtletas").addEventListener("click", () => {
    if (atletaAberto !== undefined) abrirPerfilAtleta(atletaAberto);
    else voltarParaLista();
});
modalidadeCompeticao.addEventListener("change", alternarCamposCompeticao);
formCompeticao.addEventListener("submit", salvarCompeticao);
formAtleta.addEventListener("submit", salvarAtleta);

pesquisaInscritos.addEventListener("input", mostrarInscritos);
campo("filtroInscritos").addEventListener("submit", (evento) => {
    evento.preventDefault();
    mostrarInscritos();
});
btnInscrever.addEventListener("click", abrirInscricao);
campo("cancelarInscricao").addEventListener("click", () => { modalInscricao.close(); });
campo("cancelarNovoInscrito").addEventListener("click", () => { modalInscricao.close(); });
campo("opcaoAtletaCadastrado").addEventListener("click", () => { mostrarOpcaoInscricao(false); });
campo("opcaoNovoAtleta").addEventListener("click", () => { mostrarOpcaoInscricao(true); });
campo("buscaAtletaInscricao").addEventListener("input", buscarAtletasParaInscricao);
formInscricao.addEventListener("submit", (evento) => {
    evento.preventDefault();
    if (atletaSelecionado !== undefined) {
        confirmarInscricao(atletaSelecionado, "O atleta está indisponível ou a competição está sem vagas.");
    }
});
campo("formNovoInscrito").addEventListener("submit", salvarNovoInscrito);

// Indica que o documento é um CPF, mas mantém o campo como texto
// para preservar zeros à esquerda. A validação ocorre ao salvar.
for (let id of ["documentoAtleta", "documentoNovoInscrito"]) {
    campo(id).placeholder = "CPF (11 dígitos)";
    campo(id).setAttribute("inputmode", "numeric");
}

atualizarContadores();
mostrarAba("competicoes");
