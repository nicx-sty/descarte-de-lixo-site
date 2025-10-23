document.addEventListener('DOMContentLoaded', () => {
    // === LÓGICA DE ALTERNÂNCIA DE ABAS ===
    const tabButtons = document.querySelectorAll('.tab-btn');
    const gameSections = document.querySelectorAll('.game-section');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const gameType = button.dataset.game;

            // 1. Alternar a classe 'active' nos botões
            tabButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            // 2. Mostrar/Esconder as seções de jogo
            gameSections.forEach(section => {
                if (section.id === gameType) {
                    section.classList.remove('oculto');
                } else {
                    section.classList.add('oculto');
                }
            });
            
            // 3. (Opcional) Inicializar o jogo se for a primeira vez que é aberto
            if (gameType === 'caca-palavras') {
                // Se a função de inicialização do caça-palavras ainda não rodou, chame-a
                if (!gridContainer.querySelector('.cell')) {
                     iniciarCacaPalavras();
                }
            }
        });
    });

    // Inicia o Quiz por padrão
    iniciarQuiz();
    
    // O Caça-Palavras é inicializado na primeira vez que o botão é clicado,
    // mas chame a função para garantir que os listeners estejam prontos.
    iniciarCacaPalavras(); 
});


// =================================================================
// -------------------- LÓGICA DO QUIZ ------------------------------
// =================================================================

const perguntas = [
    { pergunta: "Qual é a cor da lixeira usada para papel?", opcoes: ["Vermelha", "Azul", "Verde", "Amarela"], correta: 1 },
    { pergunta: "Onde devemos jogar restos de comida?", opcoes: ["Lixeira marrom", "Lixeira cinza", "Lixeira azul", "Lixeira amarela"], correta: 0 },
    { pergunta: "A lixeira verde é destinada para qual tipo de material?", opcoes: ["Vidro", "Metal", "Papel", "Plástico"], correta: 0 },
    { pergunta: "O que devemos fazer com pilhas e baterias usadas?", opcoes: ["Jogar no lixo comum", "Guardar em casa", "Levar a pontos de coleta específicos", "Enterrar no quintal"], correta: 2 },
    { pergunta: "Qual dessas atitudes ajuda o meio ambiente?", opcoes: ["Queimar o lixo", "Separar o lixo reciclável", "Jogar o lixo na rua", "Misturar resíduos perigosos com os comuns"], correta: 1 }
];

let quizPerguntaAtual = 0;
let quizPontuacao = 0;

const perguntaEl = document.getElementById("pergunta");
const opcoesEl = document.getElementById("opcoes");
const proximoBtn = document.getElementById("proximoBtn");
const resultadoEl = document.getElementById("resultado");
const pontuacaoFinalEl = document.getElementById("pontuacaoFinal");

function carregarPergunta() {
    const atual = perguntas[quizPerguntaAtual];
    perguntaEl.textContent = atual.pergunta;
    opcoesEl.innerHTML = "";

    atual.opcoes.forEach((opcao, i) => {
        const btn = document.createElement("button");
        btn.textContent = opcao;
        btn.onclick = () => verificarResposta(i);
        opcoesEl.appendChild(btn);
    });
    proximoBtn.disabled = true;
}

function verificarResposta(i) {
    const atual = perguntas[quizPerguntaAtual];
    const botoes = opcoesEl.querySelectorAll("button");

    botoes.forEach((btn, index) => {
        btn.disabled = true;
        if (index === atual.correta) {
            btn.style.backgroundColor = "#4caf50";
        } else if (index === i) {
            btn.style.backgroundColor = "#f44336";
        }
    });

    if (i === atual.correta) quizPontuacao++;
    proximoBtn.disabled = false;
}

proximoBtn.addEventListener("click", () => {
    quizPerguntaAtual++;
    if (quizPerguntaAtual < perguntas.length) {
        carregarPergunta();
    } else {
        mostrarResultado();
    }
});

function mostrarResultado() {
    document.getElementById("perguntaContainer").classList.add("oculto");
    proximoBtn.classList.add("oculto");
    resultadoEl.classList.remove("oculto");
    pontuacaoFinalEl.textContent = `Você acertou ${quizPontuacao} de ${perguntas.length} perguntas!`;
}

window.reiniciarQuiz = function() { // Torna a função global para ser chamada pelo onclick no HTML
    quizPerguntaAtual = 0;
    quizPontuacao = 0;
    resultadoEl.classList.add("oculto");
    document.getElementById("perguntaContainer").classList.remove("oculto");
    proximoBtn.classList.remove("oculto");
    carregarPergunta();
}

function iniciarQuiz() {
    carregarPergunta();
}

// =================================================================
// ----------------- LÓGICA DO CAÇA-PALAVRAS -----------------------
// =================================================================

const PALAVRAS = ["PAPEL", "PLASTICO", "VIDRO", "METAL", "LIXO", "ORGÂNICO", "RECICLAR"];
const GRID_LETRAS = [
    ['P', 'A', 'N', 'D', 'A', 'S', 'Z', 'F', 'C', 'O'],
    ['B', 'P', 'A', 'P', 'E', 'L', 'S', 'O', 'G', 'C'],
    ['Y', 'T', 'G', 'I', 'V', 'R', 'L', 'D', 'H', 'I'],
    ['M', 'F', 'A', 'R', 'P', 'J', 'S', 'C', 'N', 'T'],
    ['O', 'C', 'I', 'N', 'Â', 'G', 'R', 'O', 'L', 'S'],
    ['V', 'B', 'W', 'P', 'E', 'Q', 'B', 'M', 'P', 'E'],
    ['I', 'D', 'T', 'H', 'U', 'K', 'O', 'I', 'G', 'U'],
    ['D', 'O', 'J', 'N', 'M', 'A', 'C', 'J', 'E', 'R'],
    ['R', 'E', 'S', 'D', 'C', 'I', 'P', 'A', 'M', 'R'],
    ['G', 'M', 'E', 'T', 'A', 'L', 'A', 'B', 'W', 'A']
];
const TAMANHO_GRID = GRID_LETRAS.length;

let cacaPalavrasEncontradas = {};
let isDrawing = false;
let startCell = null;

const gridContainer = document.getElementById('grid-container');
const listaPalavrasEl = document.getElementById('palavras-a-encontrar');
const mensagemFinalCacaPalavrasEl = document.getElementById('mensagem-final');

function iniciarCacaPalavras() {
    // Limpa listeners antigos para evitar duplicação
    gridContainer.removeEventListener('mousedown', onMouseDown);
    document.removeEventListener('mouseup', onMouseUp);
    
    // Resetar o estado
    PALAVRAS.forEach(palavra => cacaPalavrasEncontradas[palavra] = false);
    mensagemFinalCacaPalavrasEl.classList.add('oculto');
    gridContainer.innerHTML = '';
    
    // 1. Criar o grid no DOM
    gridContainer.style.gridTemplateColumns = `repeat(${TAMANHO_GRID}, 1fr)`;
    GRID_LETRAS.forEach((linha, y) => {
        linha.forEach((letra, x) => {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.textContent = letra;
            cell.dataset.x = x;
            cell.dataset.y = y;
            cell.id = `cell-${x}-${y}`;
            gridContainer.appendChild(cell);
        });
    });

    // 2. Criar a lista de palavras
    criarListaPalavras();

    // 3. Adicionar Listeners de Eventos
    gridContainer.addEventListener('mousedown', onMouseDown);
    document.addEventListener('mouseup', onMouseUp);
}

function criarListaPalavras() {
    let ul = document.getElementById('lista-palavras');
    if (!ul) {
        ul = document.createElement('ul');
        ul.id = 'lista-palavras';
        listaPalavrasEl.appendChild(ul);
    }
    ul.innerHTML = '';
    
    PALAVRAS.forEach(palavra => {
        const li = document.createElement('li');
        li.textContent = palavra;
        li.id = `palavra-${palavra}`;
        if (cacaPalavrasEncontradas[palavra]) {
            li.classList.add('palavra-encontrada');
        }
        ul.appendChild(li);
    });
}

// === Lógica de Seleção e Verificação (Caça-Palavras) ===

function onMouseDown(e) {
    if (!e.target.classList.contains('cell')) return;
    isDrawing = true;
    startCell = e.target;
    
    document.querySelectorAll('.cell').forEach(c => c.classList.remove('selecionada'));
    startCell.classList.add('selecionada');
    
    gridContainer.addEventListener('mouseover', onMouseOver);
}

function onMouseOver(e) {
    if (!isDrawing || !e.target.classList.contains('cell')) return;
    const currentCell = e.target;
    
    document.querySelectorAll('.cell').forEach(c => c.classList.remove('selecionada'));
    
    const path = getPath(startCell, currentCell);
    path.forEach(cell => cell.classList.add('selecionada'));
}

function onMouseUp(e) {
    if (!isDrawing) return;
    isDrawing = false;
    gridContainer.removeEventListener('mouseover', onMouseOver);
    
    const endCell = e.target.classList.contains('cell') ? e.target : null;
    if (startCell && endCell) {
        verificarPalavra(startCell, endCell);
    }

    // Limpar seleção após verificação (se não for uma palavra encontrada)
    const allCells = document.querySelectorAll('.cell');
    if (!Array.from(allCells).some(c => c.classList.contains('encontrada') && c.classList.contains('selecionada'))) {
         setTimeout(() => {
            allCells.forEach(cell => cell.classList.remove('selecionada'));
        }, 300);
    }
}

function getCoords(cell) {
    return {
        x: parseInt(cell.dataset.x),
        y: parseInt(cell.dataset.y)
    };
}

function getPath(start, end) {
    const startC = getCoords(start);
    const endC = getCoords(end);
    const path = [start];

    const dx = endC.x - startC.x;
    const dy = endC.y - startC.y;

    const isHorizontal = dy === 0 && dx !== 0;
    const isVertical = dx === 0 && dy !== 0;
    const isDiagonal = Math.abs(dx) === Math.abs(dy) && dx !== 0;

    if (!isHorizontal && !isVertical && !isDiagonal) {
        return [start];
    }

    const stepX = dx === 0 ? 0 : (dx > 0 ? 1 : -1);
    const stepY = dy === 0 ? 0 : (dy > 0 ? 1 : -1);

    let currentX = startC.x + stepX;
    let currentY = startC.y + stepY;

    // Percorrer o caminho
    while (currentX !== endC.x + stepX || currentY !== endC.y + stepY) {
        const nextCell = document.getElementById(`cell-${currentX}-${currentY}`);
        if (nextCell && (currentX <= TAMANHO_GRID -1 && currentY <= TAMANHO_GRID -1)) {
            path.push(nextCell);
        } else {
            break; 
        }
        currentX += stepX;
        currentY += stepY;
    }
    
    // O último elemento precisa ser removido ou tratado
    if (path[path.length - 1] !== end) {
        // Remove a célula extra adicionada no loop
        path.pop(); 
    }
    
    return path;
}


function verificarPalavra(start, end) {
    const path = getPath(start, end);
    if (path.length < 2) return; 

    const palavraCandidataFrente = path.map(cell => cell.textContent).join('');
    const palavraCandidataTras = [...palavraCandidataFrente].reverse().join('');

    const palavraFrente = PALAVRAS.find(p => p === palavraCandidataFrente);
    const palavraTras = PALAVRAS.find(p => p === palavraCandidataTras);
    
    let palavraEncontrada = null;
    if (palavraFrente) {
        palavraEncontrada = palavraFrente;
    } else if (palavraTras) {
        palavraEncontrada = palavraTras;
    }
    
    if (palavraEncontrada && !cacaPalavrasEncontradas[palavraEncontrada]) {
        cacaPalavrasEncontradas[palavraEncontrada] = true;
        
        path.forEach(cell => {
            cell.classList.remove('selecionada');
            cell.classList.add('encontrada');
        });

        document.getElementById(`palavra-${palavraEncontrada}`).classList.add('palavra-encontrada');

        verificarVitoriaCacaPalavras();
    } else {
        // Limpar a seleção se a tentativa for inválida
        setTimeout(() => {
            path.forEach(cell => cell.classList.remove('selecionada'));
        }, 300);
    }
}

function verificarVitoriaCacaPalavras() {
    const todasEncontradas = Object.values(cacaPalavrasEncontradas).every(v => v);
    if (todasEncontradas) {
        gridContainer.removeEventListener('mousedown', onMouseDown);
        document.removeEventListener('mouseup', onMouseUp);
        
        setTimeout(() => {
            mensagemFinalCacaPalavrasEl.classList.remove('oculto');
        }, 1000);
    }
}

window.reiniciarCacaPalavras = function() { // Torna a função global
    // Remove as classes de encontrado para resetar a cor
    document.querySelectorAll('.cell').forEach(c => c.classList.remove('encontrada'));
    iniciarCacaPalavras();
}