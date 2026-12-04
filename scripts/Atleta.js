export class Atleta {
    // Campos privados que representam os dados principais do atleta.
    #nome;
    #dataNascimento;
    #nacionalidade;
    #modalidade = [];
    #docIdentidade;
    #habilitado = true;

    // Inicializa o atleta e registra a primeira modalidade informada.
    constructor(nome, dataNascimento, nacionalidade, modalidade = [], docIdentidade) {
        this.#nome = nome;
        this.#dataNascimento = dataNascimento;
        this.#nacionalidade = nacionalidade;
        this.#docIdentidade = String(docIdentidade);
        for (let item of modalidade) {
            this.adicionarModalidade(item);
        }
    }

    // Métodos de acesso permitem consultar ou alterar os dados encapsulados.
    get nome() {
        return this.#nome;
    }

    get dataNascimento() {
        return this.#dataNascimento;
    }

    get nacionalidade() {
        return this.#nacionalidade;
    }

    get modalidade() {
        return this.#modalidade.slice();
    }

    get docIdentidade() {
        return this.#docIdentidade;
    }

    get habilitado() {
        return this.#habilitado;
    }

    set nome(nome) {
        this.#nome = nome;
    }

    set dataNascimento(dataNascimento) {
        this.#dataNascimento = dataNascimento;
    }

    set nacionalidade(nacionalidade) {
        this.#nacionalidade = nacionalidade;
    }

    set habilitado(habilitado) {
        this.#habilitado = habilitado;
    }

    // Adiciona uma modalidade à lista de modalidades do atleta.
    adicionarModalidade(modalidade) {
        if (typeof modalidade === "string" && modalidade !== "" && !this.#modalidade.includes(modalidade)) {
            this.#modalidade.push(modalidade);
            return true;
        }
        return false;
    }
    // Remove uma modalidade existente e informa se a operação foi realizada.
    removerModalidade(modalidade) {
        const index = this.#modalidade.indexOf(modalidade);
        if (index !== -1) {
            this.#modalidade.splice(index, 1);
            return true;
        }
        return false;
    }

    // Monta uma representação legível das informações do atleta.
    toString() {
        return `Nome: ${this.#nome}
        \nData de Nascimento: ${this.#dataNascimento}
        \nNacionalidade: ${this.#nacionalidade}
        \nModalidades: ${this.#modalidade.join(', ')}
        \nDocumento de Identidade: ${this.#docIdentidade}`;
    }

    // Converte os dados do atleta para JSON para serem persistidos.
    stringify() {
    return JSON.stringify({
        nome: this.#nome,
        dataNascimento: this.#dataNascimento,
        nacionalidade: this.#nacionalidade,
        modalidade: this.#modalidade,
        docIdentidade: this.#docIdentidade,
        habilitado: this.#habilitado
    });
}
}