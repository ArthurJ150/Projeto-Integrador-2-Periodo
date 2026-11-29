import { CompeticaoController } from './CompeticaoController.js';

// Cria o controlador central e define os dados usados pela interface.
const controller = new CompeticaoController();
const modalidades = ["Maratona", "Trail Running"];
const campo = id => document.getElementById(id);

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
// Constrói os cards de competição aplicando filtro e busca.
function criarCardsCompeticao() {
    // Obtém a modalidade selecionada e busca as competições correspondentes.
    const modalidade = slModalidades.value;
    const competicoes = modalidade
        ? controller.filtrarCompeticoesPorModalidade(modalidade)
        : controller.filtrarCompeticoesPorNome("");
    // Normaliza o texto digitado para tornar a busca insensível a maiúsculas e acentos.
    const busca = normalizar(inPesquisa.value);
    const listaCompeticoes = competicoes.filter(dados =>
        normalizar(dados.nome).includes(busca) || normalizar(dados.local).includes(busca));
    // Reúne os cards em um fragmento antes de inserir tudo na página de uma vez.
    const fragmento = document.createDocumentFragment();

    // Percorre cada competição encontrada e cria um card para ela.
    for (const dados of listaCompeticoes) {
        // Recupera o objeto completo para consultar a quantidade de inscritos.
        const competicao = controller.consultarCompeticao(dados.nome);
        const card = modeloCard.content.firstElementChild.cloneNode(true);
        const inscritos = competicao.participantes.length;
        const capacidade = dados.capacidade ?? 0;
        // Impede que o número de vagas fique negativo caso os dados sejam inconsistentes.
        const vagas = Math.max(0, capacidade - inscritos);
        const unidade = vagas === 1 ? "vaga" : "vagas";
        const botao = card.querySelector("button");

        // Preenche nome, modalidade, ocupação, data e local do card.
        card.querySelector("h2").textContent = dados.nome;
        card.querySelector(".card-etiqueta").textContent = dados.modalidade;
        card.querySelector(".card-resumo").textContent =
            `${inscritos}/${capacidade} inscritos (${vagas} ${unidade})`;
        card.querySelector(".card-primeira-info").textContent = `Data: ${formatarData(dados.data)}`;
        card.querySelector(".card-segunda-info").textContent = `Local: ${dados.local}`;

        // Configura o botão para abrir o perfil da competição correspondente.
        botao.textContent = "Gerenciar inscritos";
        botao.setAttribute("aria-label", `Gerenciar inscritos em ${dados.nome}`);
        botao.addEventListener("click", () => abrirPerfilCompeticao(dados.nome, dados.modalidade));

        // Adiciona o card montado ao fragmento temporário.
        fragmento.appendChild(card);
    }

    // Substitui os cards existentes, mantendo o cartão de adição ao final.
    cards.replaceChildren(fragmento, cardAdicionar);
    // Ajusta a mensagem exibida quando não há competições.
    semResultados.textContent = busca || modalidade
        ? "Nenhuma competição encontrada." : "Nenhuma competição cadastrada.";
    semResultados.hidden = listaCompeticoes.length > 0;
}

// Constrói os cards de atletas ativos aplicando filtro e busca.
function criarCardsAtletas() {
    // Lê os filtros de texto e modalidade usados na lista de atletas.
    const busca = normalizar(inPesquisa.value);
    const modalidade = slModalidades.value;
    // Mantém apenas atletas ativos que correspondem aos filtros informados.
    const atletas = controller.listarAtletas().filter(atleta =>
        (!modalidade || modalidadesDoAtleta(atleta).includes(modalidade)) &&
        (normalizar(atleta.nome).includes(busca) || normalizar(atleta.nacionalidade).includes(busca)));
    const fragmento = document.createDocumentFragment();

    // Percorre os atletas filtrados e cria um card para cada ficha.
    for (const atleta of atletas) {
        const card = modeloCard.content.firstElementChild.cloneNode(true);
        const iniciais = card.querySelector(".card-iniciais");
        const botao = card.querySelector("button");

        // Configura a apresentação específica de um card de atleta.
        card.classList.add("card-atleta");
        iniciais.textContent = iniciaisDoNome(atleta.nome);
        iniciais.hidden = false;

        card.querySelector("h2").textContent = atleta.nome;
        card.querySelector(".card-etiqueta").textContent = textoModalidades(atleta);
        card.querySelector(".card-primeira-info").textContent = `Idade: ${textoIdade(atleta.idade)}`;
        card.querySelector(".card-segunda-info").textContent = `Nacionalidade: ${atleta.nacionalidade}`;
        card.querySelector(".card-resumo").hidden = true;
        // Define o botão que abre a ficha do atleta selecionado.
        botao.textContent = "Ver ficha";
        botao.setAttribute("aria-label", `Ver ficha de ${atleta.nome}`);
        botao.addEventListener("click", () => abrirPerfilAtleta(atleta.docIdentidade));
        fragmento.appendChild(card);
    }

    // Atualiza a área de cards e informa se a busca não encontrou resultados.
    cards.replaceChildren(fragmento, cardAdicionar);
    semResultados.textContent = busca || modalidade
        ? "Nenhum atleta encontrado." : "Nenhum atleta para exibir.";
    semResultados.hidden = atletas.length > 0;
}

// Calcula os totais e monta as linhas do relatório de vagas.
function criarRelatorio() {
    const linhas = document.createDocumentFragment();
    // Acumula os totais gerais enquanto cada competição é analisada.
    let somaVagas = 0;
    let somaDisponiveis = 0;
    let somaOcupadas = 0;

    // Percorre todas as competições para calcular vagas, ocupação e disponibilidade.
    for (const dados of controller.filtrarCompeticoesPorNome("")) {
        const competicao = controller.consultarCompeticao(dados.nome);
        const vagas = Number(dados.capacidade ?? 0);
        const ocupadas = competicao.participantes.length;
        const disponiveis = Math.max(0, vagas - ocupadas);

        const linha = document.createElement("tr");
        const nome = document.createElement("th");
        nome.scope = "row";
        nome.textContent = dados.nome;
        linha.appendChild(nome);
        // Insere os três valores numéricos como células da linha.
        for (const valor of [vagas, disponiveis, ocupadas]) {
            linha.insertCell().textContent = String(valor);
        }
        linhas.appendChild(linha);

        // Soma os valores desta linha aos totais do relatório.
        somaVagas += vagas;
        somaDisponiveis += disponiveis;
        somaOcupadas += ocupadas;
    }

    linhasRelatorio.replaceChildren(linhas);
    totalVagas.textContent = String(somaVagas);
    totalDisponiveis.textContent = String(somaDisponiveis);
    totalOcupadas.textContent = String(somaOcupadas);
}

// Alterna entre atletas, competições e relatório da aplicação.
function mostrarAba(aba) {
    const botoes = Array.from(abas);
    // Ignora chamadas que não correspondem a nenhuma aba conhecida.
    if (!botoes.some(botao => botao.dataset.aba === aba)) {
        return;
    }

    // Atualiza o estado visual e de acessibilidade dos botões das abas.
    for (const botao of botoes) {
        botao.setAttribute("aria-pressed", String(botao.dataset.aba === aba));
    }

    // Limpa filtros ao trocar de aba para evitar pesquisas acumuladas.
    if (abaAtual !== aba) {
        inPesquisa.value = "";
        slModalidades.value = "";
    }
    // Fecha perfis anteriores ao entrar em uma nova aba.
    abaAtual = aba;
    competicaoAberta = undefined;
    atletaAberto = undefined;
    sucessoCadastro.hidden = true;

    // O relatório possui uma tela própria e não usa os cards.
    if (aba === "relatorio") {
        criarRelatorio();
        mostrarTela(relatorio);
        return;
    }

    // Adapta textos e opções dependendo da aba atual.
    const mostrarAtletas = aba === "atletas";
    const rotuloAdicionar = mostrarAtletas ? "Adicionar Atleta" : "Adicionar Competição";
    const busca = mostrarAtletas ? "Buscar atleta ou nacionalidade" : "Buscar competição ou local";

    lista.setAttribute("aria-label", mostrarAtletas ? "Atletas" : "Competições");
    inPesquisa.placeholder = busca + "...";
    inPesquisa.setAttribute("aria-label", busca);
    btnAdicionar.textContent = "+ " + rotuloAdicionar;
    textoCardAdicionar.textContent = rotuloAdicionar;

    preencherOpcoes(slModalidades, modalidades, "Todas as modalidades", slModalidades.value);
    atualizarCards();
    mostrarTela(lista);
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
// Remove acentos e padroniza textos para facilitar buscas.
function normalizar(texto) {
    // Retira espaços nas pontas, converte para minúsculas e remove diacríticos.
    return (texto ?? "").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

// Reúne modalidades do atleta sem valores vazios.
function modalidadesDoAtleta(atleta) {
    // Achata arrays e remove entradas vazias para obter modalidades válidas.
    return atleta.modalidade.flat(Infinity).filter(Boolean);
}

// Converte o conjunto de modalidades em um texto exibido na tela.
function textoModalidades(atleta) {
    return modalidadesDoAtleta(atleta).join(", ") || "Sem modalidade";
}

// Atualiza um campo de seleção com opções e uma seleção opcional.
function preencherOpcoes(select, opcoes, rotuloVazio, selecionada) {
    // Converte cada opção em um elemento <option> da página.
    const elementos = opcoes.map(opcao => new Option(opcao, opcao));
    // Adiciona uma opção vazia no início, quando ela deve existir.
    if (rotuloVazio) {
        elementos.unshift(new Option(rotuloVazio, ""));
    }
    select.replaceChildren(...elementos);
    // Restaura a opção selecionada somente se ela continua disponível.
    if (selecionada != null && elementos.some(opcao => opcao.value === selecionada)) {
        select.value = selecionada;
    }
}

// Gera as iniciais usadas no avatar textual do atleta.
function iniciaisDoNome(nome) {
    // Separa o nome em palavras e seleciona a primeira letra de início e fim.
    const partes = nome.trim().split(/\s+/);
    const ultima = partes.length > 1 ? partes.at(-1).charAt(0) : "";
    return (partes[0].charAt(0) + ultima).toUpperCase();
}

// Formata a idade para singular, plural ou valor desconhecido.
function textoIdade(idade) {
    // Trata valores inválidos ou negativos como idade não informada.
    if (!Number.isFinite(idade) || idade < 0) {
        return "não informada";
    }
    return idade + (idade === 1 ? " ano" : " anos");
}

// Converte datas brasileiras em formato ISO quando necessário.
function dataISO(data = "") {
    return /^\d{2}\/\d{2}\/\d{4}$/.test(data) ? data.split("/").reverse().join("-") : data;
}

// Exibe uma data no formato brasileiro de forma segura.
function formatarData(data) {
    const iso = dataISO(data);
    return /^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso.split("-").reverse().join("/") : data || "Não informada";
}

// Obtém a data atual no formato usado pelos campos HTML.
function hojeISO() {
    const hoje = new Date();
    const mes = String(hoje.getMonth() + 1).padStart(2, "0");
    const dia = String(hoje.getDate()).padStart(2, "0");
    return `${hoje.getFullYear()}-${mes}-${dia}`;
}

// Calcula quantos dias existem entre uma data e o dia atual.
function diasAte(data) {
    return (Date.parse(dataISO(data)) - Date.parse(hojeISO())) / 86400000;
}

// Exibe somente uma tela e, opcionalmente, move o foco para ela.
function mostrarTela(tela, foco) {
    // Percorre todas as seções e oculta aquelas diferentes da tela ativa.
    for (const secao of [lista, relatorio, perfilCompeticao, perfilAtleta, cadastroCompeticao, cadastroAtleta]) {
        secao.hidden = secao !== tela;
    }
    // Exibe a navegação apenas nas telas de listagem e relatório.
    navegacao.hidden = tela !== lista && tela !== relatorio;
    // Move o foco para o elemento informado, quando houver um.
    foco?.focus();
}

// Mostra ou oculta uma mensagem associada a um elemento.
function exibirMensagem(elemento, texto) {
    elemento.textContent = texto;
    elemento.hidden = !texto;
}

// Atualiza os contadores gerais exibidos na navegação.
function atualizarContadores() {
    // Conta as competições cadastradas e os atletas habilitados.
    const competicoes = controller.filtrarCompeticoesPorNome("").length;
    const atletas = controller.listarAtletas().length;
    campo("totalCompeticoes").textContent = competicoes + (competicoes === 1 ? " competição" : " competições");
    campo("totalAtletas").textContent = atletas + (atletas === 1 ? " atleta" : " atletas");
}

// Volta para a lista atual e apresenta uma mensagem de sucesso.
function voltarParaLista(aviso = "") {
    mostrarAba(abaAtual);
    exibirMensagem(sucessoCadastro, aviso);
    btnAdicionar.focus();
}

// Executa uma operação do controlador e trata a mensagem de erro.
function executarOperacao(operacao, saida, erro) {
    // Uma operação bem-sucedida atualiza os contadores e confirma o fluxo.
    if (operacao()) {
        atualizarContadores();
        return true;
    }

    // Uma operação rejeitada mantém a tela atual e exibe o motivo.
    exibirMensagem(saida, erro);
    return false;
}

// ---------- Perfis ----------
// Abre o perfil da competição selecionada.
function abrirPerfilCompeticao(nome, modalidade) {
    competicaoAberta = nome;
    tipoCompeticaoAberta = modalidade;
    pesquisaInscritos.value = "";
    atualizarPerfilCompeticao();
}

// Atualiza dados, vagas e detalhes exibidos no perfil da competição.
function atualizarPerfilCompeticao(aviso = "") {
    // Recupera a competição aberta e calcula os dados de ocupação.
    const competicao = controller.consultarCompeticao(competicaoAberta);
    const inscritos = competicao.participantes.length;
    const capacidade = competicao.capacidade ?? 0;
    const detalhes = [formatarData(competicao.data), competicao.local, tipoCompeticaoAberta];
    // Acrescenta a distância sempre que ela estiver disponível.
    if (competicao.distancia != null) {
        detalhes.push(`${competicao.distancia} km`);
    }
    // Monta os detalhes exclusivos da Maratona.
    if (tipoCompeticaoAberta === "Maratona") {
        if (competicao.altimetria != null) detalhes.push(`Altimetria: ${competicao.altimetria} m`);
        if (typeof competicao.percursoUrbano === "boolean") {
            detalhes.push(competicao.percursoUrbano ? "Percurso urbano" : "Percurso não urbano");
        }
    } else {
        // Monta os detalhes exclusivos do Trail Running.
        if (competicao.tipoTerreno) detalhes.push(`Terreno: ${competicao.tipoTerreno}`);
        if (competicao.nivelDificuldade) detalhes.push(`Dificuldade: ${competicao.nivelDificuldade}`);
        if (competicao.checkpoints != null) detalhes.push(`Checkpoints: ${competicao.checkpoints}`);
        if (competicao.tipoDisputa) detalhes.push(`Disputa: ${competicao.tipoDisputa}`);
    }

    // Atualiza textos, contadores e o aviso de vagas da tela.
    tituloPerfil.textContent = competicao.nome;
    campo("informacoesPerfil").textContent = detalhes.join(" · ");
    campo("vagasPerfil").textContent = `${inscritos}/${capacidade}`;
    campo("textoVagasPerfil").textContent = "Vagas ocupadas";
    const dias = diasAte(competicao.data);
    campo("diasPerfil").textContent = Number.isFinite(dias) ? Math.max(0, dias) : "—";
    // Bloqueia novas inscrições quando não restam vagas.
    btnInscrever.disabled = inscritos >= capacidade;
    exibirMensagem(avisoInscricao, btnInscrever.disabled ? "Todas as vagas estão ocupadas." : "");
    exibirMensagem(mensagemPerfil, aviso);
    // Recarrega os inscritos e apresenta o perfil completo.
    mostrarInscritos();
    mostrarTela(perfilCompeticao, tituloPerfil);
}

// Filtra e monta a tabela de atletas inscritos na competição.
function mostrarInscritos() {
    // Normaliza a pesquisa feita dentro da tabela de inscritos.
    const pesquisa = normalizar(pesquisaInscritos.value);
    // Filtra os participantes pelo nome antes de montar as linhas.
    const inscritos = controller.consultarCompeticao(competicaoAberta).participantes
        .filter(atleta => normalizar(atleta.nome).includes(pesquisa));
    // Converte cada atleta em uma linha baseada no modelo da tabela.
    const linhas = inscritos.map(atleta => {
        const linha = modeloInscrito.content.firstElementChild.cloneNode(true);
        const [idade, nacionalidade, modalidade] = linha.querySelectorAll("td");
        linha.querySelector("th").textContent = atleta.nome;
        idade.textContent = textoIdade(controller.calcularIdade(atleta.dataNascimento));
        nacionalidade.textContent = atleta.nacionalidade;
        modalidade.textContent = textoModalidades(atleta);
        linha.querySelector(".ficha-inscrito").addEventListener("click", () => abrirPerfilAtleta(atleta.docIdentidade));
        linha.querySelector(".remover-inscrito").addEventListener("click", () => removerInscricao(atleta));
        return linha;
    });
    // Quando não há linhas, cria uma única mensagem de estado vazio.
    if (linhas.length === 0) {
        const linha = document.createElement("tr");
        const celula = linha.insertCell();
        celula.colSpan = 5;
        celula.textContent = pesquisa ? "Nenhum inscrito encontrado." : "Nenhum atleta inscrito.";
        linhas.push(linha);
    }
    linhasInscritos.replaceChildren(...linhas);
}

// Abre a ficha completa de um atleta e suas participações.
function abrirPerfilAtleta(documento, aviso = "") {
    atletaAberto = documento;
    const atleta = controller.consultarAtleta(documento);
    // Preenche os dados principais da ficha do atleta.
    campo("nomePerfilAtleta").textContent = atleta.nome;
    campo("documentoPerfilAtleta").textContent = atleta.docIdentidade;
    campo("nascimentoPerfilAtleta").textContent = formatarData(atleta.dataNascimento);
    campo("paisPerfilAtleta").textContent = atleta.nacionalidade;
    campo("modalidadePerfilAtleta").textContent = textoModalidades(atleta);
    campo("iniciaisPerfilAtleta").textContent = iniciaisDoNome(atleta.nome);
    btnVoltarDoPerfilAtleta.textContent = competicaoAberta ? "← Voltar para Competição" : "← Voltar para Atletas";
    // Oculta ações de edição e exclusão quando o atleta está inativo.
    btnEditarAtleta.hidden = !atleta.habilitado;
    campo("excluirAtleta").hidden = !atleta.habilitado;

    // Converte cada competição participada em um item visual.
    const competicoes = controller.mostrarCompeticoesParticipadasPorAtleta(documento);
    const itens = competicoes.map(competicao => {
        const item = modeloCompeticaoDoAtleta.content.firstElementChild.cloneNode(true);
        item.querySelector("strong").textContent = competicao.nome;
        item.querySelector("p").textContent =
            [formatarData(competicao.data), competicao.local, competicao.modalidade].join(" · ");
        item.querySelector(".status-competicao-atleta").textContent = diasAte(competicao.data) < 0
            ? "Participou" : "Inscrito";
        return item;
    });
    competicoesDoAtleta.replaceChildren(...itens);
    campo("semCompeticoesAtleta").hidden = itens.length > 0;
    exibirMensagem(mensagemPerfilAtleta, atleta.habilitado ? aviso : "Atleta inativo.");
    mostrarTela(perfilAtleta, tituloPerfilAtleta);
}

// Retorna ao perfil anterior ou à listagem correspondente.
function voltarDoPerfilAtleta(aviso = "") {
    atletaAberto = undefined;
    // Decide se deve voltar ao perfil da competição ou à lista principal.
    if (competicaoAberta) {
        atualizarPerfilCompeticao(aviso);
    } else {
        voltarParaLista(aviso);
    }
}

// Confirma e exclui uma competição existente.
function excluirCompeticao() {
    // Pede confirmação e só executa a exclusão se o usuário aceitar.
    if (window.confirm(`Excluir ${competicaoAberta} e suas inscrições?`) &&
        executarOperacao(() => controller.deletarCompeticao(competicaoAberta),
            mensagemPerfil, "Não foi possível excluir esta competição.")) {
        voltarParaLista("Competição excluída.");
    }
}

// Confirma e desativa um atleta sem remover seu histórico.
function excluirAtleta() {
    const atleta = controller.consultarAtleta(atletaAberto);
    // Confirma a desativação e preserva as inscrições já existentes.
    if (window.confirm(`Excluir ${atleta.nome} da lista de atletas ativos? As inscrições existentes serão mantidas.`) &&
        executarOperacao(() => controller.excluirAtleta(atletaAberto),
            mensagemPerfilAtleta, "Não foi possível excluir este atleta.")) {
        voltarDoPerfilAtleta("Atleta excluído.");
    }
}

// ---------- Cadastro e edição ----------
// Alterna os campos específicos conforme a modalidade escolhida.
function alternarCamposCompeticao() {
    // Descobre qual modalidade está ativa no formulário.
    const maratona = modalidadeCompeticao.value === "Maratona";
    // Associa cada grupo de campos à sua modalidade.
    const grupos = [[campo("camposMaratona"), maratona], [campo("camposTrailRunning"), !maratona]];
    // Percorre os dois grupos para ocultar ou habilitar seus campos.
    for (const [grupo, ativo] of grupos) {
        grupo.hidden = !ativo;
        // Desabilita os campos invisíveis para que não sejam enviados.
        for (const elemento of grupo.querySelectorAll("input, select")) {
            elemento.disabled = !ativo;
        }
    }
}

// Prepara o formulário para cadastrar ou editar uma competição.
function abrirCadastroCompeticao() {
    // Limpa o formulário antes de preencher os dados, se houver edição.
    formCompeticao.reset();
    const anterior = controller.consultarCompeticao(competicaoAberta);
    // Em edição, bloqueia a modalidade porque ela não pode ser trocada.
    preencherOpcoes(modalidadeCompeticao, modalidades, "", anterior ? tipoCompeticaoAberta : "Maratona");
    modalidadeCompeticao.disabled = Boolean(anterior);
    campo("tituloCadastro").textContent = anterior ? "Editar Competição" : "Competição";
    campo("voltarCompeticoes").textContent = anterior ? "← Voltar para o Perfil" : "← Voltar para Competições";
    vagasCompeticao.min = Math.max(1, anterior?.participantes.length ?? 0);
    campo("distanciaCompeticao").required = anterior?.distancia != null;
    campo("checkpointsCompeticao").required = anterior?.checkpoints != null;
    exibirMensagem(erroCadastro, "");

    // Quando existe uma competição anterior, copia seus dados para o formulário.
    if (anterior) {
        nomeCompeticao.value = anterior.nome;
        localCompeticao.value = anterior.local;
        dataCompeticao.value = dataISO(anterior.data);
        vagasCompeticao.value = anterior.capacidade ?? "";
        campo("distanciaCompeticao").value = anterior.distancia ?? "";
        campo("altimetriaCompeticao").value = anterior.altimetria ?? "";
        campo("percursoUrbano").value = typeof anterior.percursoUrbano === "boolean"
            ? (anterior.percursoUrbano ? "sim" : "nao") : "";
        campo("tipoTerreno").value = anterior.tipoTerreno ?? "";
        campo("nivelDificuldade").value = anterior.nivelDificuldade ?? "";
        campo("checkpointsCompeticao").value = anterior.checkpoints ?? "";
        campo("tipoDisputa").value = anterior.tipoDisputa ?? "";
    }
    alternarCamposCompeticao();
    mostrarTela(cadastroCompeticao, nomeCompeticao);
}

// Lê um campo numérico opcional e converte em número ou indefinido.
function lerNumero(id) {
    // Campos vazios representam valor indefinido, não zero.
    const valor = campo(id).value;
    return valor === "" ? undefined : Number(valor);
}

// Valida e envia os dados da competição para criação ou edição.
function salvarCompeticao(evento) {
    // Impede o envio tradicional do formulário para processar os dados por JavaScript.
    evento.preventDefault();
    const nome = nomeCompeticao.value.trim();
    const local = localCompeticao.value.trim();
    const capacidade = Number(vagasCompeticao.value);
    const anterior = controller.consultarCompeticao(competicaoAberta);
    // Valida campos obrigatórios e garante vagas suficientes para os inscritos atuais.
    if (!nome || !local || !dataCompeticao.value ||
        !Number.isSafeInteger(capacidade) || capacidade < Math.max(1, anterior?.participantes.length ?? 0)) {
        exibirMensagem(erroCadastro, "Preencha o nome, o local, a data e um total de vagas válido.");
        return;
    }

    // Dados comuns são compartilhados pelas duas modalidades.
    const comuns = [nome, local, dataCompeticao.value, lerNumero("distanciaCompeticao"), capacidade];
    let operacao;
    // Monta a operação específica de acordo com a modalidade escolhida.
    switch (modalidadeCompeticao.value) {
        case "Maratona": {
            const percurso = campo("percursoUrbano").value;
            const dados = [...comuns, lerNumero("altimetriaCompeticao"), percurso ? percurso === "sim" : undefined];
            // Decide entre editar o registro atual ou cadastrar um novo.
            operacao = anterior ? () => controller.editarMaratona(...dados, competicaoAberta)
                : () => controller.cadastrarMaratona(...dados);
            break;
        }
        case "Trail Running": {
            const dados = [...comuns, campo("tipoTerreno").value.trim(), campo("nivelDificuldade").value.trim(),
                lerNumero("checkpointsCompeticao"), campo("tipoDisputa").value.trim()];
            // Define a operação de edição ou cadastro para o Trail Running.
            operacao = anterior ? () => controller.editarTrailRunning(...dados, competicaoAberta)
                : () => controller.cadastrarTrailRunning(...dados);
            break;
        }
        default:
            exibirMensagem(erroCadastro, "Selecione a modalidade da competição.");
            return;
    }

    // Atualiza a navegação após sucesso ou mantém o formulário em caso de erro.
    if (executarOperacao(operacao, erroCadastro, "Já existe uma competição com esse nome.")) {
        // Após editar, volta ao perfil da competição atualizada.
        if (anterior) {
            competicaoAberta = nome;
            atualizarPerfilCompeticao("Competição atualizada.");
        } else {
            // Após cadastrar, limpa filtros e volta à lista atualizada.
            inPesquisa.value = slModalidades.value = "";
            voltarParaLista("Competição cadastrada.");
        }
    }
}

// Prepara o formulário para cadastrar ou editar um atleta.
function abrirCadastroAtleta() {
    formAtleta.reset();
    const anterior = controller.consultarAtleta(atletaAberto);
    const documento = campo("documentoAtleta");
    // Impede alterar o documento de um atleta durante a edição.
    documento.readOnly = Boolean(anterior);
    nascimentoAtleta.max = hojeISO();
    nascimentoAtleta.required = !anterior || Boolean(anterior.dataNascimento);
    modalidadeAtleta.required = !anterior;
    campo("tituloCadastroAtleta").textContent = anterior ? "Editar Atleta" : "Atleta";
    campo("voltarAtletas").textContent = anterior ? "← Voltar para a Ficha" : "← Voltar para Atletas";
    campo("rotuloModalidadeAtleta").textContent = anterior ? "Adicionar modalidade" : "Modalidade";
    const existentes = anterior ? modalidadesDoAtleta(anterior) : [];
    // Remove modalidades já existentes das opções oferecidas em uma edição.
    preencherOpcoes(modalidadeAtleta, modalidades.filter(opcao => !existentes.includes(opcao)),
        anterior ? "Manter modalidades atuais" : "Selecione uma modalidade");
    exibirMensagem(erroCadastroAtleta, "");

    // Copia os dados existentes para os campos do formulário.
    if (anterior) {
        documento.value = anterior.docIdentidade;
        nomeAtleta.value = anterior.nome;
        nascimentoAtleta.value = dataISO(anterior.dataNascimento);
        paisAtleta.value = anterior.nacionalidade;
    }
    mostrarTela(cadastroAtleta, nomeAtleta);
}

// Valida e envia os dados do atleta para criação ou atualização.
function salvarAtleta(evento) {
    // Processa o cadastro ou a edição sem recarregar a página.
    evento.preventDefault();
    const documento = campo("documentoAtleta").value.trim();
    const nome = nomeAtleta.value.trim();
    const pais = paisAtleta.value.trim();
    const data = nascimentoAtleta.value;
    const modalidade = modalidadeAtleta.value;
    const editando = atletaAberto !== undefined;
    // Exige documento, nome e nacionalidade e valida novos cadastros por completo.
    if (!documento || !nome || !pais || (!editando && (!data || !modalidade))) {
        exibirMensagem(erroCadastroAtleta, "Preencha os campos obrigatórios do atleta.");
        return;
    }

    // Usa o documento atual em edição e cria um novo registro em cadastro.
    const operacao = editando
        ? () => controller.atualizarAtleta(atletaAberto, nome, data, pais, modalidade)
        : () => controller.cadastrarAtleta(nome, data, pais, modalidade, documento);
    // Atualiza a ficha após edição ou a lista após novo cadastro.
    if (executarOperacao(operacao, erroCadastroAtleta, "Já existe um atleta com esse documento.")) {
        if (editando) {
            abrirPerfilAtleta(atletaAberto, "Atleta atualizado.");
        } else {
            inPesquisa.value = slModalidades.value = "";
            voltarParaLista("Atleta cadastrado.");
        }
    }
}

// Escolhe qual formulário de cadastro deve ser aberto.
function abrirCadastro() {
    // Escolhe o formulário conforme a aba ativa.
    if (abaAtual === "atletas") {
        abrirCadastroAtleta();
    } else {
        abrirCadastroCompeticao();
    }
}

// ---------- Inscrições ----------
// Busca atletas disponíveis e permite selecionar um deles.
function buscarAtletasParaInscricao() {
    // Normaliza o texto digitado no campo de pesquisa.
    const busca = normalizar(campo("buscaAtletaInscricao").value);
    const competicao = controller.consultarCompeticao(competicaoAberta);
    // Reúne os documentos já inscritos para impedir inscrições repetidas.
    const inscritos = new Set(competicao.participantes.map(atleta => atleta.docIdentidade));
    // Filtra atletas habilitados que ainda não estão na competição.
    const atletas = controller.listarAtletas().filter(atleta =>
        !inscritos.has(atleta.docIdentidade) && normalizar(atleta.nome).includes(busca));
    const listaAtletas = campo("resultadosAtletaInscricao");
    const confirmar = campo("confirmarInscricao");
    const mensagemBusca = campo("mensagemBuscaAtleta");
    atletaSelecionado = undefined;
    confirmar.disabled = true;
    exibirMensagem(campo("erroInscricao"), "");

    // Converte cada atleta disponível em um botão selecionável.
    const itens = atletas.map(atleta => {
        const item = document.createElement("li");
        const botao = document.createElement("button");
        const nome = document.createElement("strong");
        const detalhes = document.createElement("span");
        item.className = "resultado-atleta-inscricao";
        botao.type = "button";
        botao.setAttribute("aria-pressed", "false");
        nome.textContent = atleta.nome;
        detalhes.textContent = `${atleta.docIdentidade} · ${textoModalidades(atleta)}`;
        botao.append(nome, detalhes);
        // Ao clicar, guarda o documento e destaca somente o atleta escolhido.
        botao.addEventListener("click", () => {
            atletaSelecionado = atleta.docIdentidade;
            confirmar.disabled = false;
            // Percorre os botões para atualizar o estado visual de seleção.
            for (const opcao of listaAtletas.querySelectorAll("button")) {
                opcao.setAttribute("aria-pressed", String(opcao === botao));
            }
            exibirMensagem(mensagemBusca, `Selecionado: ${atleta.nome}`);
        });
        item.appendChild(botao);
        return item;
    });
    listaAtletas.replaceChildren(...itens);
    listaAtletas.hidden = itens.length === 0;
    exibirMensagem(mensagemBusca, itens.length ? "" : "Nenhum atleta disponível para inscrição.");
}

// Alterna entre inscrever um atleta cadastrado ou cadastrar outro.
function mostrarOpcaoInscricao(novoAtleta) {
    // Exibe um dos dois formulários e atualiza os estados dos botões.
    formInscricao.hidden = novoAtleta;
    campo("formNovoInscrito").hidden = !novoAtleta;
    campo("opcaoAtletaCadastrado").setAttribute("aria-pressed", String(!novoAtleta));
    campo("opcaoNovoAtleta").setAttribute("aria-pressed", String(novoAtleta));
    exibirMensagem(campo("erroInscricao"), "");
    // Atualiza automaticamente os atletas disponíveis no modo cadastrado.
    if (!novoAtleta) {
        buscarAtletasParaInscricao();
    }
    campo(novoAtleta ? "documentoNovoInscrito" : "buscaAtletaInscricao").focus();
}

// Abre o diálogo de inscrição e prepara suas opções.
function abrirInscricao() {
    // Reinicia os formulários e prepara o limite de data de nascimento.
    formInscricao.reset();
    campo("formNovoInscrito").reset();
    campo("nascimentoNovoInscrito").max = hojeISO();
    // Sugere como padrão a modalidade da competição aberta.
    preencherOpcoes(campo("modalidadeNovoInscrito"), modalidades, "", tipoCompeticaoAberta);
    // Abre o diálogo e começa pela opção de atleta já cadastrado.
    modalInscricao.showModal();
    mostrarOpcaoInscricao(false);
}

// Confirma a inscrição de um atleta já cadastrado.
function confirmarInscricao(documento, mensagemErro) {
    // Tenta adicionar o atleta e fecha o diálogo somente em caso de sucesso.
    if (executarOperacao(() => controller.cadastrarAtletaEmCompeticao(competicaoAberta, documento),
        campo("erroInscricao"), mensagemErro)) {
        modalInscricao.close();
        pesquisaInscritos.value = "";
        atualizarPerfilCompeticao("Atleta inscrito.");
    }
}

// Valida, cadastra e inscreve um novo atleta no mesmo fluxo.
function salvarNovoInscrito(evento) {
    // Impede o envio padrão e realiza todas as validações no JavaScript.
    evento.preventDefault();
    const documento = campo("documentoNovoInscrito").value.trim();
    const nome = campo("nomeNovoInscrito").value.trim();
    const pais = campo("paisNovoInscrito").value.trim();
    const data = campo("nascimentoNovoInscrito").value;
    const modalidade = campo("modalidadeNovoInscrito").value;
    const erro = campo("erroInscricao");
    const prova = controller.consultarCompeticao(competicaoAberta);
    // Exige o preenchimento de todos os dados do novo atleta.
    if (!documento || !nome || !pais || !data || !modalidade) {
        exibirMensagem(erro, "Preencha os dados do novo atleta.");
        return;
    }
    // Impede cadastrar um novo inscrito quando não restam vagas.
    if (prova.participantes.length >= (prova.capacidade ?? 0)) {
        exibirMensagem(erro, "A competição está sem vagas.");
        return;
    }
    // Cadastra o atleta e, em seguida, tenta realizar sua inscrição.
    if (executarOperacao(() => controller.cadastrarAtleta(nome, data, pais, modalidade, documento),
        erro, "Já existe um atleta com esse documento. Use a opção Atleta Cadastrado.")) {
        confirmarInscricao(documento, "O atleta foi cadastrado. Use Atleta Cadastrado para inscrevê-lo.");
    }
}

// Confirma e remove a inscrição de um atleta da competição.
function removerInscricao(atleta) {
    // Solicita confirmação antes de remover o participante da competição.
    if (window.confirm(`Remover a inscrição de ${atleta.nome}?`) &&
        executarOperacao(() => controller.removerAtletaDaCompeticao(competicaoAberta, atleta.docIdentidade),
            mensagemPerfil, "Não foi possível remover esta inscrição.")) {
        atualizarPerfilCompeticao("Inscrição removida.");
    }
}

// ---------- Eventos ----------
// Conecta os controles da interface às funções correspondentes.
// Cada botão da barra de abas chama a função que ativa a aba correspondente.
for (const botao of abas) {
    botao.addEventListener("click", () => mostrarAba(botao.dataset.aba));
}
// Campos de busca e filtros atualizam os cards ao serem alterados.
inPesquisa.addEventListener("input", atualizarCards);
slModalidades.addEventListener("change", atualizarCards);
// Os diferentes botões de adicionar chamam o formulário adequado à aba ativa.
btnAdicionar.addEventListener("click", abrirCadastro);
cardAdicionar.addEventListener("click", abrirCadastro);
campo("voltarDoPerfil").addEventListener("click", () => voltarParaLista());
btnVoltarDoPerfilAtleta.addEventListener("click", () => voltarDoPerfilAtleta());
btnEditarCompeticao.addEventListener("click", abrirCadastroCompeticao);
btnEditarAtleta.addEventListener("click", abrirCadastroAtleta);
campo("excluirCompeticao").addEventListener("click", excluirCompeticao);
campo("excluirAtleta").addEventListener("click", excluirAtleta);

// Os botões de voltar preservam o contexto da competição ou da ficha.
campo("voltarCompeticoes").addEventListener("click", () => {
    if (competicaoAberta) atualizarPerfilCompeticao();
    else voltarParaLista();
});
campo("voltarAtletas").addEventListener("click", () => {
    if (atletaAberto !== undefined) abrirPerfilAtleta(atletaAberto);
    else voltarParaLista();
});
// Trocar a modalidade mostra somente os campos daquela modalidade.
modalidadeCompeticao.addEventListener("change", alternarCamposCompeticao);
// Os formulários são processados por funções próprias em vez de recarregamento.
formCompeticao.addEventListener("submit", salvarCompeticao);
formAtleta.addEventListener("submit", salvarAtleta);

// A busca de inscritos filtra a tabela enquanto o usuário digita ou envia o filtro.
pesquisaInscritos.addEventListener("input", mostrarInscritos);
campo("filtroInscritos").addEventListener("submit", evento => {
    // Impede o recarregamento da página ao enviar o formulário de pesquisa.
    evento.preventDefault();
    mostrarInscritos();
});
btnInscrever.addEventListener("click", abrirInscricao);
campo("cancelarInscricao").addEventListener("click", () => modalInscricao.close());
campo("cancelarNovoInscrito").addEventListener("click", () => modalInscricao.close());
campo("opcaoAtletaCadastrado").addEventListener("click", () => mostrarOpcaoInscricao(false));
campo("opcaoNovoAtleta").addEventListener("click", () => mostrarOpcaoInscricao(true));
campo("buscaAtletaInscricao").addEventListener("input", buscarAtletasParaInscricao);
// Confirma a seleção de um atleta cadastrado ao enviar o formulário.
formInscricao.addEventListener("submit", evento => {
    evento.preventDefault();
    if (atletaSelecionado !== undefined) {
        confirmarInscricao(atletaSelecionado, "O atleta está indisponível ou a competição está sem vagas.");
    }
});
campo("formNovoInscrito").addEventListener("submit", salvarNovoInscrito);

atualizarContadores();
mostrarAba("competicoes");
