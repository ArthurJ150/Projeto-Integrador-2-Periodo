import { Competicao } from "./Competicao.js";

export class Maratona extends Competicao {
    // Campos exclusivos da modalidade Maratona.
    #altimetria;
    #percursoUrbano;

    // Inicializa os dados comuns e as informações específicas da maratona.
    constructor(nome, local, data, distancia, capacidade, altimetria, percursoUrbano, participantes) {
        super(nome, local, data, distancia, capacidade, participantes);
        this.#altimetria = altimetria;
        this.#percursoUrbano = percursoUrbano;
    }
    
    // Permitem consultar os dados específicos da maratona.
    get altimetria() {
        return this.#altimetria;
    }
    
    get percursoUrbano() {
        return this.#percursoUrbano;
    }

    // Permitem alterar os dados específicos da maratona.
    set altimetria(altimetria) {
        this.#altimetria = altimetria;
    }

    set percursoUrbano(percursoUrbano) {
        this.#percursoUrbano = percursoUrbano;
    }

    // Complementa o resumo geral com altimetria e tipo de percurso.
    gerarResumo() {
        return `${super.gerarResumo()}
        \nAltimetria: ${this.#altimetria} m
        \nPercurso Urbano: ${this.#percursoUrbano ? "Sim" : "Não"}`;
    }
    // Inclui a modalidade e os dados exclusivos na serialização.
    stringify() {
        return JSON.stringify({
            ...JSON.parse(super.stringify()),
            modalidade: "Maratona",
            altimetria: this.#altimetria,
            percursoUrbano: this.#percursoUrbano
        });
    }

    // Mantém compatibilidade com a grafia alternativa usada anteriormente.
    stringfy() {
        return this.stringify();
    }
}
