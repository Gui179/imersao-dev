let cardContainer = document.querySelector(".card-container");
let dados = [];

function debounce(func, delay) {
    let timeout;
    return function(...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), delay);
    };
}

function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

function toggleTheme() {
    document.body.classList.toggle("light-theme");
    if (document.body.classList.contains("light-theme")) {
        localStorage.setItem("theme", "light");
    } else {
        localStorage.setItem("theme", "dark");
    }
}

function toggleFocusMode() {
    document.body.classList.toggle("focus-mode");
}

async function carregarDados() {
    const loadingMessage = document.getElementById('loading-message');
    const errorMessage = document.getElementById('error-message');
    loadingMessage.style.display = 'block';
    errorMessage.style.display = 'none';

    try {
        let resposta = await fetch("data.json");
        if (!resposta.ok) {
            throw new Error(`HTTP error! status: ${resposta.status}`);
        }
        dados = await resposta.json();
    } catch (error) {
        console.error('Erro ao carregar dados:', error);
        errorMessage.style.display = 'block';
    } finally {
        loadingMessage.style.display = 'none';
    }
}

function iniciarBusca() {
    let input = document.querySelector("input");
    let termoBusca = input.value.toLowerCase();
    let dadosFiltrados = dados.filter(dado => 
        dado.nome.toLowerCase().includes(termoBusca) || 
        dado.descricao.toLowerCase().includes(termoBusca)
    );
    renderizarCards(dadosFiltrados, termoBusca);
}

function renderizarCards(dados, termoBusca) {
    cardContainer.innerHTML = "";

    if (dados.length === 0) {
        cardContainer.innerHTML = `<p>Nenhum resultado encontrado.</p>`;
        return;
    }

    for (let dado of dados) {
        let nome = dado.nome;
        let descricao = dado.descricao;

        if (termoBusca && termoBusca.trim() !== "") {
            const regex = new RegExp(termoBusca, 'gi');
            nome = nome.replace(regex, (match) => `<span class="highlight">${match}</span>`);
            descricao = descricao.replace(regex, (match) => `<span class="highlight">${match}</span>`);
        }

        let article = document.createElement("article");
        article.classList.add("card");
        article.innerHTML = `
        <h2>${nome}</h2>
        <p>${dado.ano}</p>
        <p>${descricao}</p>
        <a href="${dado.link}" target="_blank">Saiba mais</a>
        <button class="copy-btn">Copiar</button>
        `
        
        article.addEventListener("mouseenter", () => {
            article.style.backgroundColor = "#3c4043";
        });

        article.addEventListener("mouseleave", () => {
            article.style.backgroundColor = "transparent";
        });

        article.addEventListener("click", (e) => {
            if (!e.target.classList.contains('copy-btn')) {
                window.open(dado.link, "_blank");
            }
        });

        const copyBtn = article.querySelector('.copy-btn');
        copyBtn.addEventListener('click', () => {
            const textToCopy = `
                Nome: ${dado.nome}
                Ano: ${dado.ano}
                Descrição: ${dado.descricao}
            `;
            navigator.clipboard.writeText(textToCopy.trim()).then(() => {
                copyBtn.textContent = 'Copiado!';
                setTimeout(() => {
                    copyBtn.textContent = 'Copiar';
                }, 2000);
            });
        });

        cardContainer.appendChild(article);
    }
}

function sentindoSorte() {
    let randomIndex = Math.floor(Math.random() * dados.length);
    let randomCard = dados[randomIndex];
    renderizarCards([randomCard]);
}

function limparBusca() {
    let input = document.querySelector("input");
    input.value = "";
    cardContainer.innerHTML = "";
}

function printCards() {
    window.print();
}

document.addEventListener("DOMContentLoaded", () => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "light") {
        document.body.classList.add("light-theme");
    }

    carregarDados();

    const debouncedBusca = debounce(iniciarBusca, 300);
    const throttledBusca = throttle(iniciarBusca, 300);

    document.querySelector("input").addEventListener("keydown", debouncedBusca);
    document.querySelector("input").addEventListener("blur", iniciarBusca);
    document.querySelector("input").addEventListener("focus", (event) => {
        event.target.select();
    });

    window.addEventListener("resize", throttledBusca);
});

let mybutton = document.getElementById("back-to-top");
let main = document.querySelector("main");

main.onscroll = function() {scrollFunction()};

function scrollFunction() {
  if (main.scrollTop > 20) {
    mybutton.style.display = "block";
  } else {
    mybutton.style.display = "none";
  }
}

function topFunction() {
  main.scrollTop = 0;
}
