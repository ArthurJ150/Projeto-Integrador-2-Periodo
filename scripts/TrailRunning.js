import { Competicao } from "./Competicao.js";

export class TrailRunning extends Competicao {
    #tipoTerreno;
    #nivelDificuldade;
    #checkpoints;
    #tipoDisputa;

    constructor(nome, local, data, distancia, capacidade, tipoTerreno, nivelDificuldade, checkpoints, tipoDisputa, participantes) {
        super(nome, local, data, distancia, capacidade, participantes);
        this.#tipoTerreno = tipoTerreno;
        this.#nivelDificuldade = nivelDificuldade;
        if (checkpoints > 0) {
            this.#checkpoints = checkpoints;
        }
        this.#tipoDisputa = tipoDisputa;
    }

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

    gerarResumo() {
        return `${super.gerarResumo()}
        \nTipo de Terreno: ${this.#tipoTerreno}
        \nNível de Dificuldade: ${this.#nivelDificuldade}
        \nCheckpoints: ${this.#checkpoints}
        \nTipo de Disputa: ${this.#tipoDisputa}`;
    }
    stringify() {
        return JSON.stringify({
            ...JSON.parse(super.stringify()),
            modalidade: "Trail Running",
            tipoTerreno: this.#tipoTerreno,
            nivelDificuldade: this.#nivelDificuldade,
            checkpoints: this.#checkpoints,
            tipoDisputa: this.#tipoDisputa
        });
    }
}
