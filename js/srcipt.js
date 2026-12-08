const LOJA = {
    email: "",
    whatsapp: ""
};

const PRODUTOS = [
    { id: 1, nome: "Blusa branca de alças", preco: 59.90, categoria: "blusas", img: "item1.png" },
    { id: 2, nome: "Vestido midi preto casual", preco: 119.90, categoria: "vestidos", img: "item2.png" },
    { id: 3, nome: "Vestido preto com fenda", preco: 129.90, categoria: "vestidos", img: "item3.png" },
    { id: 4, nome: "Conjunto blazer e saia", preco: 219.90, categoria: "conjuntos", img: "item4.png" },
    { id: 5, nome: "Conjunto alfaiataria bege", preco: 239.90, categoria: "conjuntos", img: "item5.png" },
    { id: 6, nome: "Conjunto longo verde", preco: 179.90, categoria: "conjuntos", img: "item6.png" },
    { id: 7, nome: "Conjunto amarelo", preco: 159.90, categoria: "conjuntos", img: "mulherAmarelo.png" },
    { id: 8, nome: "Conjunto preto com colete", preco: 169.90, categoria: "conjuntos", img: "mulherPreto.png" }
];

const $ = (seletor) => document.querySelector(seletor);
const moeda = (valor) => valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

let sacola = {};
try {
    sacola = JSON.parse(localStorage.getItem("sacola")) || {};
} catch (erro) {
    sacola = {};
}

function alterar(id, quantidade) {
    sacola[id] = (sacola[id] || 0) + quantidade;
    if (sacola[id] <= 0) delete sacola[id];
    try {
        localStorage.setItem("sacola", JSON.stringify(sacola));
    } catch (erro) {}
    $("#avisoCarrinho").textContent = "";
    desenharSacola();
}

function itensDaSacola() {
    return PRODUTOS.filter((p) => sacola[p.id]).map((p) => ({ ...p, qtd: sacola[p.id] }));
}

function desenharSacola() {
    const itens = itensDaSacola();
    const lista = $("#itensCarrinho");
    lista.innerHTML = itens.length ? "" : "<li>Sua sacola está vazia.</li>";

    itens.forEach((item) => {
        const li = document.createElement("li");
        li.innerHTML = `<span>${item.nome}<br>${moeda(item.preco)}</span>
            <button type="button" aria-label="Diminuir">−</button>
            <b>${item.qtd}</b>
            <button type="button" aria-label="Aumentar">+</button>`;
        const [menos, mais] = li.querySelectorAll("button");
        menos.addEventListener("click", () => alterar(item.id, -1));
        mais.addEventListener("click", () => alterar(item.id, 1));
        lista.appendChild(li);
    });

    $("#qtdCarrinho").textContent = itens.reduce((soma, i) => soma + i.qtd, 0);
    $("#totalCarrinho").textContent = moeda(itens.reduce((soma, i) => soma + i.qtd * i.preco, 0));
}

$("#abrirCarrinho").addEventListener("click", () => { $("#carrinho").hidden = false; });
$("#fecharCarrinho").addEventListener("click", () => { $("#carrinho").hidden = true; });

$("#finalizar").addEventListener("click", () => {
    const itens = itensDaSacola();
    const aviso = $("#avisoCarrinho");
    if (!itens.length) {
        aviso.textContent = "Adicione um produto antes de finalizar.";
        return;
    }
    if (!LOJA.whatsapp) {
        aviso.textContent = "Os pedidos on-line ainda não estão disponíveis.";
        return;
    }
    const linhas = itens.map((i) => `${i.qtd}x ${i.nome} (${moeda(i.preco)})`);
    const texto = `Olá! Quero fazer um pedido:\n${linhas.join("\n")}\nTotal: ${$("#totalCarrinho").textContent}`;
    window.open(`https://wa.me/${LOJA.whatsapp}?text=${encodeURIComponent(texto)}`, "_blank", "noopener");
});

function desenharVitrine(categoria) {
    const vitrine = $("#vitrine");
    vitrine.innerHTML = "";
    PRODUTOS.filter((p) => categoria === "todos" || p.categoria === categoria).forEach((p) => {
        const card = document.createElement("article");
        card.className = "produto";
        card.innerHTML = `<img src="imagems/${p.img}" alt="${p.nome}">
            <h3>${p.nome}</h3>
            <strong>${moeda(p.preco)}</strong>
            <button type="button" class="botao">Adicionar à sacola</button>`;
        card.querySelector("button").addEventListener("click", () => {
            alterar(p.id, 1);
            $("#carrinho").hidden = false;
        });
        vitrine.appendChild(card);
    });
}

if ($("#vitrine")) {
    desenharVitrine("todos");
    document.querySelectorAll("#filtros button").forEach((botao) => {
        botao.addEventListener("click", () => {
            document.querySelectorAll("#filtros button").forEach((b) => {
                b.classList.toggle("ativo", b === botao);
                b.setAttribute("aria-pressed", b === botao);
            });
            desenharVitrine(botao.dataset.categoria);
        });
    });
}

function ligarFormulario(seletor, assunto) {
    const form = $(seletor);
    if (!form) return;
    form.addEventListener("submit", (evento) => {
        evento.preventDefault();
        const aviso = form.querySelector(".aviso");
        if (!LOJA.email) {
            aviso.textContent = "O envio ainda não está disponível. Sua mensagem não foi enviada.";
            return;
        }
        const corpo = [...new FormData(form)].map(([campo, valor]) => `${campo}: ${valor}`).join("\n");
        window.location.href = `mailto:${LOJA.email}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`;
        aviso.textContent = "Confirme o envio no seu programa de e-mail.";
    });
}

ligarFormulario("#formFeedback", "Feedback do site");
ligarFormulario("#formContato", "Contato pelo site");

desenharSacola();
