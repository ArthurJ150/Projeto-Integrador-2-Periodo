import { Atleta } from "./Atleta.js";

export class Competicao {
    // Guarda os dados comuns a todas as modalidades de competição.
    #nome;
    #local;
    #data;
    #distancia;
    #capacidade;
    #participantes;

    // Inicializa a competição e valida os dados numéricos positivos.
    constructor(nome, local, data, distancia, capacidade, participantes = []) {
        this.#nome = nome;
        this.#local = local;
        this.#data = data;
        if (distancia > 0) {
            this.#distancia = distancia;
        }
        if (capacidade > 0) {
            this.#capacidade = capacidade;
        }
        // Copia a lista para preservar o encapsulamento dos participantes.
        this.#participantes = participantes.slice();
    }

    // Permitem consultar os campos privados da competição.
    get nome() {
        return this.#nome;
    }

    get local() {
        return this.#local;
    }

    get data() {
        return this.#data;
    }

    get distancia() {
        return this.#distancia;
    }

    get capacidade() {
        return this.#capacidade;
    }

    get participantes() {
        return this.#participantes.slice();
    }

    // Permitem atualizar os campos principais da competição.
    set nome(nome) {
        this.#nome = nome;
    }

    set local(local) {
        this.#local = local;
    }

    set data(data) {
        this.#data = data;
    }

    set distancia(distancia) {
        if (distancia > 0) {
            this.#distancia = distancia;
        }
    }

    set capacidade(capacidade) {
        if (capacidade > 0) {
            this.#capacidade = capacidade;
        }
    }

    // Inscreve um atleta somente quando ele é válido e ainda existe vaga.
    adicionarParticipante(atleta) {
        if (this.#participantes.length < this.#capacidade) {
            if (atleta instanceof Atleta && atleta.habilitado && !this.#participantes.includes(atleta)) {
                this.#participantes.push(atleta);
                return true;
            }
        }
        return false;
    }

    // Remove um atleta já inscrito e indica se a remoção aconteceu.
    removerParticipante(atleta) {
        if (atleta instanceof Atleta) {
            const index = this.#participantes.indexOf(atleta);
            if (index !== -1) {
                this.#participantes.splice(index, 1);
                return true;
            }
        }
        return false;
    }

    // Gera um resumo textual reutilizado pelas modalidades específicas.
    toString() {
        return `Corrida: ${this.#nome}
        \nLocal: ${this.#local}
        \nData: ${this.#data}
        \nDistância: ${this.#distancia} km
        \nCapacidade: ${this.#capacidade} participantes
        \nParticipantes: ${this.#participantes.map((atleta) => atleta.nome).join(", ")}`;
    }
    // Converte a competição e seus participantes em dados JSON persistíveis.
    obterModalidade() {
        return "Competição";
    }

    // Objeto literal com os campos comuns; as subclasses acrescentam seus campos.
    obterDados() {
        let participantes = [];
        for (let atleta of this.#participantes) {
            participantes.push(atleta.docIdentidade);
        }
        return {
            nome: this.#nome,
            local: this.#local,
            data: this.#data,
            distancia: this.#distancia,
            capacidade: this.#capacidade,
            modalidade: this.obterModalidade(),
            participantes: participantes
        };
    }

    stringify() {
        // Polimorfismo: this.obterDados() executa a versão da subclasse.
        return JSON.stringify(this.obterDados());
    }
}
