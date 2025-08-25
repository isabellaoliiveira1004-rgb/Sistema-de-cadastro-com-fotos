const form = document.getElementById("formAluno");
const nomeInput = document.getElementById("nome"); 
const idadeInput = document.getElementById("idade");
const cursoInput = document.getElementById("curso");
const emailInput = document.getElementById("email");
const fotoInput = document.getElementById("foto");
const buscaInput = document.getElementById("busca");
const listaAlunos = document.getElementById("listaAlunos");
const totalDisplay = document.getElementById("total");
const btnAdd = document.getElementById("btnAdd");

let alunos = JSON.parse(localStorage.getItem("alunos")) || [];
let editIndex = null;
let fotoBase64 = "";

function salvarLocalStorage() {
    localStorage.setItem("alunos", JSON.stringify(alunos));
}

// Função para ler a imagem e salvar em base64
function lerImagem(file) {
    return new Promise((resolve, reject) => {
        if (!file) resolve(""); // Sem imagem
        const reader = new FileReader();
        reader.onload = e => resolve(e.target.result);
        reader.onerror = err => reject(err);
        reader.readAsDataURL(file);
    });
}

async function adicionarAluno(e) {
    e.preventDefault();

    const nome = nomeInput.value.trim();
    const idade = idadeInput.value.trim();
    const curso = cursoInput.value.trim();
    const email = emailInput.value.trim();

    if (!nome || !idade || !curso || !email) {
        alert("Preencha todos os campos!");
        return;
    }

    // Se estiver editando e não trocar a foto, manter a antiga
    if (fotoInput.files.length > 0) {
        fotoBase64 = await lerImagem(fotoInput.files[0]);
    } else if (editIndex !== null) {
        // Mantém foto atual ao editar sem trocar
        fotoBase64 = alunos[editIndex].foto || "";
    } else {
        fotoBase64 = "";
    }

    const alunoData = { nome, idade, curso, email, foto: fotoBase64 };

    if (editIndex === null) {
        alunos.push(alunoData);
    } else {
        alunos[editIndex] = alunoData;
    }

    salvarLocalStorage();
    atualizarLista();
    limparFormulario();
}

function renderTabela(lista) {
    listaAlunos.innerHTML = "";

    lista.forEach(({ nome, idade, curso, email, foto }, idx) => {
        const alunoOriginalIndex = alunos.findIndex(
            a => a.nome === nome && a.idade == idade && a.curso === curso && a.email
			=== email
        );

        const tr = document.createElement("tr");

        tr.innerHTML = `
        <td>${foto ? `<img src="${foto}" alt="${nome}" class="foto-aluno" />` : "-"}</td>
        <td>${nome}</td>
        <td>${idade}</td>
        <td>${curso}</td>
        <td>${email}</td>
        <td class="actions">
          <button class="edit-btn" data-index="${alunoOriginalIndex}">Editar</button>
          <button class="delete-btn" data-index="${alunoOriginalIndex}">Excluir</button>
        </td>
      `;

        listaAlunos.appendChild(tr);
    });

    totalDisplay.textContent = lista.length;

    document.querySelectorAll(".edit-btn").forEach(btn =>
        btn.addEventListener("click", e => {
            const index = parseInt(e.target.getAttribute("data-index"));
            editarAluno(index);
        })
    );
    document.querySelectorAll(".delete-btn").forEach(btn =>
        btn.addEventListener("click", e => {
            const index = parseInt(e.target.getAttribute("data-index"));
            excluirAluno(index);
        })
    );
}

function atualizarLista() {
    const termo = buscaInput.value.trim().toLowerCase();
    if (termo === "") {
        renderTabela(alunos);
    } else {
        const filtrados = alunos.filter(({ nome, curso }) =>
            nome.toLowerCase().includes(termo) || curso.toLowerCase().includes(termo)
        );
        renderTabela(filtrados);
    }
}

function limparFormulario() {
    form.reset();
    editIndex = null;
    fotoBase64 = "";
    btnAdd.textContent = "Adicionar";
}

function editarAluno(index) {
    const aluno = alunos[index];
    nomeInput.value = aluno.nome;
    idadeInput.value = aluno.idade;
    cursoInput.value = aluno.curso;
    emailInput.value = aluno.email;
    fotoBase64 = aluno.foto || "";
    editIndex = index;
    btnAdd.textContent = "Salvar";
}

function excluirAluno(index) {
    if (confirm("Deseja realmente excluir este aluno?")) {
        alunos.splice(index, 1);
        salvarLocalStorage();
        atualizarLista();
        if (editIndex === index) {
            limparFormulario();
        }
    }
}

form.addEventListener("submit", adicionarAluno);
buscaInput.addEventListener("input", atualizarLista);

atualizarLista();