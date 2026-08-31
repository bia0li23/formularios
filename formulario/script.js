const CHAVE_STORAGE = "trabalhosFICE";

const form = document.getElementById("formTrabalho");
const tabela = document.getElementById("tabelaTrabalhos");
const mensagemVazia = document.getElementById("mensagemVazia");

const idInput = document.getElementById("id");
const tituloInput = document.getElementById("titulo");
const autorInput = document.getElementById("autor");
const emailInput = document.getElementById("email");
const areaInput = document.getElementById("area");
const modalidadeInput = document.getElementById("modalidade");
const dataInput = document.getElementById("data");
const resumoInput = document.getElementById("resumo");
const autoresInput = document.getElementById("autores");
const arquivoInput = document.getElementById("arquivo");

const btnSalvar = document.getElementById("btnSalvar");
const btnCancelar = document.getElementById("btnCancelar");
const tituloFormulario = document.getElementById("tituloFormulario");
const arquivoAtual = document.getElementById("arquivoAtual");

function obterTrabalhos() {
    const dados = localStorage.getItem(CHAVE_STORAGE);

    if (dados) {
        return JSON.parse(dados);
    }

    return [];
}

function salvarTrabalhos(trabalhos) {
    localStorage.setItem(
        CHAVE_STORAGE,
        JSON.stringify(trabalhos)
    );
}

function converterArquivoParaBase64(arquivo) {
    return new Promise((resolve, reject) => {
        const leitor = new FileReader();

        leitor.onload = function () {
            resolve(leitor.result);
        };

        leitor.onerror = function () {
            reject("Erro ao ler o arquivo.");
        };

        leitor.readAsDataURL(arquivo);
    });
}

form.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const trabalhos = obterTrabalhos();

    const id = idInput.value;

    let arquivoBase64 = null;
    let nomeArquivo = null;

    if (arquivoInput.files.length > 0) {
        const arquivo = arquivoInput.files[0];

        if (
            arquivo.type !== "application/pdf" &&
            !arquivo.name.toLowerCase().endsWith(".pdf")
        ) {
            alert("Por favor, selecione um arquivo PDF.");
            return;
        }

        arquivoBase64 = await converterArquivoParaBase64(arquivo);
        nomeArquivo = arquivo.name;
    }

    if (id) {
        const indice = trabalhos.findIndex(
            trabalho => trabalho.id === id
        );

        if (indice !== -1) {
            if (!arquivoBase64) {
                arquivoBase64 = trabalhos[indice].arquivo;
                nomeArquivo = trabalhos[indice].nomeArquivo;
            }

            trabalhos[indice] = {
                id: id,
                titulo: tituloInput.value,
                autor: autorInput.value,
                email: emailInput.value,
                area: areaInput.value,
                modalidade: modalidadeInput.value,
                data: dataInput.value,
                resumo: resumoInput.value,
                autores: autoresInput.value,
                arquivo: arquivoBase64,
                nomeArquivo: nomeArquivo
            };
        }

        salvarTrabalhos(trabalhos);

        alert("Trabalho alterado com sucesso!");
    } else {
        if (!arquivoBase64) {
            alert("Selecione o arquivo PDF do trabalho.");
            return;
        }

        const novoTrabalho = {
            id: Date.now().toString(),
            titulo: tituloInput.value,
            autor: autorInput.value,
            email: emailInput.value,
            area: areaInput.value,
            modalidade: modalidadeInput.value,
            data: dataInput.value,
            resumo: resumoInput.value,
            autores: autoresInput.value,
            arquivo: arquivoBase64,
            nomeArquivo: nomeArquivo
        };

        trabalhos.push(novoTrabalho);

        salvarTrabalhos(trabalhos);

        alert("Trabalho cadastrado com sucesso!");
    }

    limparFormulario();
    mostrarTrabalhos();
});

function mostrarTrabalhos() {
    const trabalhos = obterTrabalhos();

    tabela.innerHTML = "";

    if (trabalhos.length === 0) {
        mensagemVazia.style.display = "block";
        return;
    }

    mensagemVazia.style.display = "none";

    trabalhos.forEach(function (trabalho) {
        const linha = document.createElement("tr");

        linha.innerHTML = `
            <td>${escaparHTML(trabalho.titulo)}</td>
            <td>${escaparHTML(trabalho.autor)}</td>
            <td>${escaparHTML(trabalho.email)}</td>
            <td>${escaparHTML(trabalho.area)}</td>
            <td>${escaparHTML(trabalho.modalidade)}</td>
            <td>${formatarData(trabalho.data)}</td>
            <td>
                ${trabalho.autores
                    ? escaparHTML(trabalho.autores)
                    : "—"
                }
            </td>
            <td>
                <a
                    href="${trabalho.arquivo}"
                    download="${escaparHTML(trabalho.nomeArquivo)}"
                    class="link-pdf"
                >
                    Ver PDF
                </a>
            </td>
            <td class="acoes">
                <button
                    class="editar"
                    onclick="editarTrabalho('${trabalho.id}')"
                >
                    Editar
                </button>

                <button
                    class="excluir"
                    onclick="excluirTrabalho('${trabalho.id}')"
                >
                    Excluir
                </button>
            </td>
        `;

        tabela.appendChild(linha);
    });
}

function editarTrabalho(id) {
    const trabalhos = obterTrabalhos();

    const trabalho = trabalhos.find(
        trabalho => trabalho.id === id
    );

    if (!trabalho) {
        return;
    }

    idInput.value = trabalho.id;
    tituloInput.value = trabalho.titulo;
    autorInput.value = trabalho.autor;
    emailInput.value = trabalho.email;
    areaInput.value = trabalho.area;
    modalidadeInput.value = trabalho.modalidade;
    dataInput.value = trabalho.data;
    resumoInput.value = trabalho.resumo;
    autoresInput.value = trabalho.autores;

    arquivoInput.required = false;

    arquivoAtual.textContent =
        "Arquivo atual: " + trabalho.nomeArquivo;

    tituloFormulario.textContent = "Alterar Trabalho";
    btnSalvar.textContent = "Salvar Alterações";
    btnCancelar.hidden = false;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

function excluirTrabalho(id) {
    const confirmar = confirm(
        "Tem certeza que deseja excluir este trabalho?"
    );

    if (!confirmar) {
        return;
    }

    let trabalhos = obterTrabalhos();

    trabalhos = trabalhos.filter(
        trabalho => trabalho.id !== id
    );

    salvarTrabalhos(trabalhos);

    mostrarTrabalhos();

    alert("Trabalho excluído com sucesso!");
}

function cancelarEdicao() {
    limparFormulario();
}

function limparFormulario() {
    form.reset();

    idInput.value = "";

    tituloFormulario.textContent = "Cadastrar Trabalho";
    btnSalvar.textContent = "Cadastrar Trabalho";
    btnCancelar.hidden = true;

    arquivoInput.required = true;
    arquivoAtual.textContent = "";
}

function formatarData(data) {
    if (!data) {
        return "";
    }

    const partes = data.split("-");

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function escaparHTML(texto) {
    if (!texto) {
        return "";
    }

    const div = document.createElement("div");

    div.textContent = texto;

    return div.innerHTML;
}

mostrarTrabalhos();
