import { Competicao } from "./Competicao.js";

export class TrailRunning extends Competicao {
    // Campos exclusivos da modalidade Trail Running.
    #tipoTerreno;
    #nivelDificuldade;
    #checkpoints;
    #tipoDisputa;

    // Inicializa os dados comuns e detalhes específicos do percurso.
    constructor(nome, local, data, distancia, capacidade, tipoTerreno, nivelDificuldade, checkpoints, tipoDisputa, participantes) {
        super(nome, local, data, distancia, capacidade, participantes);
        this.#tipoTerreno = tipoTerreno;
        this.#nivelDificuldade = nivelDificuldade;
        if (checkpoints > 0) {
            this.#checkpoints = checkpoints;
        }
        this.#tipoDisputa = tipoDisputa;
    }

    // Permitem consultar os dados específicos do Trail Running.
    get tipoTerreno() {
        return this.#tipoTerreno;
    }

    get nivelDificuldade() {
        return this.#nivelDificuldade;
    }

    get checkpoints() {
        return this.#checkpoints;
    }

    get tipoDisputa() {
        return this.#tipoDisputa;
    }

    // Permitem alterar os dados específicos do Trail Running.
    set tipoTerreno(tipoTerreno) {
        this.#tipoTerreno = tipoTerreno;
    }

    set nivelDificuldade(nivelDificuldade) {
        this.#nivelDificuldade = nivelDificuldade;
    }

    set checkpoints(checkpoints) {
        if (checkpoints > 0) {
            this.#checkpoints = checkpoints;
        }
    }

    set tipoDisputa(tipoDisputa) {
        this.#tipoDisputa = tipoDisputa;
    }

    // Complementa o resumo geral com terreno, dificuldade e disputa.
    toString() {
        return `${super.toString()}
        \nTipo de Terreno: ${this.#tipoTerreno}
        \nNível de Dificuldade: ${this.#nivelDificuldade}
        \nCheckpoints: ${this.#checkpoints}
        \nTipo de Disputa: ${this.#tipoDisputa}`;
    }
    // Inclui a modalidade e seus campos exclusivos na serialização.
    obterModalidade() {
        return "Trail Running";
    }

    obterDados() {
        let dados = super.obterDados();
        dados.tipoTerreno = this.#tipoTerreno;
        dados.nivelDificuldade = this.#nivelDificuldade;
        dados.checkpoints = this.#checkpoints;
        dados.tipoDisputa = this.#tipoDisputa;
        return dados;
    }
}
