/* ==========================================================================
   METANET OS // MOTOR DE INTELIGÊNCIA LOGICA E COMPORTAMENTO (JS)
   ========================================================================== */

// --- 1. RELÓGIO DO SISTEMA (HUD) ---
function updateClock() {
    const now = new Date();
    const clockElement = document.getElementById('live-clock');
    if (clockElement) {
        clockElement.innerText = now.toLocaleTimeString() + " // " + now.toLocaleDateString('pt-BR');
    }
}

// --- 2. MOTOR DE NAVEGAÇÃO INTERNA (S.P.A.) ---
function navigate(targetId) {
    // Remove a classe 'active' de todos os botões do menu lateral
    document.querySelectorAll('.menu-btn').forEach(btn => btn.classList.remove('active'));
    
    // Oculta todos os viewports de conteúdo
    document.querySelectorAll('.viewport-section').forEach(view => view.classList.remove('active'));

    // Localiza o botão correto e adiciona a classe 'active'
    const targetBtn = Array.from(document.querySelectorAll('.menu-btn')).find(btn => btn.getAttribute('onclick').includes(targetId));
    if (targetBtn) {
        targetBtn.classList.add('active');
    }

    // Exibe a seção correspondente com efeito de transição
    const targetView = document.getElementById(targetId);
    if (targetView) {
        targetView.classList.add('active');
    }
}

// --- 3. BANCO DE DADOS E LÓGICA DO SIMULADOR TÁTICO (QUIZ) ---
const simulationNodes = [
    {
        text: "CENÁRIO CRÍTICO ALFA: Você presencia um grupo de usuários coordenando comentários depreciativos na foto de perfil de um colega seu, utilizando termos racistas e homofóbicos mascarados por gírias de rede. Qual o protocolo padrão de resposta?",
        choices: [
            { text: "Ignorar o evento, visto que canais de comentários não possuem relevância jurídica no mundo real.", correct: false, diag: "DIAGNÓSTICO: ERRO GRAVE. Interações virtuais geram responsabilidades civis e criminais. O silêncio valida o agressor." },
            { text: "Capturar as telas documentando horários, IDs únicos das contas e registrar denúncia interna na plataforma e em órgãos policiais competentes.", correct: true, diag: "DIAGNÓSTICO: PROTOCOLO CORRETO. A coleta de evidências brutas protege a cadeia de custódia do crime digital." },
            { text: "Revidar os ataques xingando os agressores no mesmo nível com contas falsas para defender seu colega.", correct: false, diag: "DIAGNÓSTICO: FALHA DE DIRETRIZ. Responder a ataques cibernéticos usando os mesmos métodos criminosos expõe você a retaliações e processos por crimes de honra." }
        ]
    },
    {
        text: "CENÁRIO CRÍTICO BETA: Um perfil anônimo em um app de conversas envia para você um link contendo fotos íntimas vazadas supostamente de uma pessoa da sua instituição de ensino. Qual a conduta tática correta?",
        choices: [
            { text: "Deletar a mensagem imediatamente, alertar o administrador do grupo sobre o vazamento e prestar suporte confidencial à vítima, sem jamais repassar a mídia.", correct: true, diag: "DIAGNÓSTICO: EXCELENTE. O repasse de conteúdo íntimo não consentido configura crime. Interromper o vetor de transmissão protege o alvo." },
            { text: "Baixar o arquivo para conferir a veracidade antes de tomar qualquer atitude drástica.", correct: false, diag: "DIAGNÓSTICO: FALHA TÁTICA. O download ou arquivamento de mídias obtidas por meios ilícitos compromete sua integridade legal." }
        ]
    }
];

let currentSimIndex = 0;

function runSimulation() {
    const node = simulationNodes[currentSimIndex];
    const textDisplay = document.getElementById('sim-text-display');
    const optionsAnchor = document.getElementById('sim-options-display');
    const diagBox = document.getElementById('sim-diagnostic');
    const nextBtn = document.getElementById('next-sim-btn');

    if (!node || !textDisplay || !optionsAnchor) return;

    // Atualiza o texto do cenário
    textDisplay.innerText = node.text;
    
    // Reseta elementos visuais de feedback
    optionsAnchor.innerHTML = '';
    diagBox.style.display = 'none';
    nextBtn.style.display = 'none';

    // Injeta os botões de escolha dinamicamente
    node.choices.forEach(choice => {
        const btn = document.createElement('button');
        btn.classList.add('choice-row');
        btn.innerText = choice.text;
        btn.onclick = () => judgeChoice(choice);
        optionsAnchor.appendChild(btn);
    });
}

function judgeChoice(choice) {
    const diagBox = document.getElementById('sim-diagnostic');
    const nextBtn = document.getElementById('next-sim-btn');
    
    if (!diagBox || !nextBtn) return;

    diagBox.style.display = 'block';
    diagBox.innerText = choice.diag;
    
    // Aplica estilização de sucesso (verde) ou falha (rosa) baseado na escolha
    if (choice.correct) {
        diagBox.style.background = "rgba(57, 255, 20, 0.1)";
        diagBox.style.border = "1px solid var(--matrix-green)";
        diagBox.style.color = "var(--matrix-green)";
    } else {
        diagBox.style.background = "rgba(255, 0, 127, 0.1)";
        diagBox.style.border = "1px solid var(--neon-pink)";
        diagBox.style.color = "var(--neon-pink)";
    }
    
    // Torna o botão de avançar visível
    nextBtn.style.display = 'inline-block';
}

function advanceSim() {
    currentSimIndex++;
    // Se chegar ao fim dos cenários, reinicia o ciclo
    if (currentSimIndex >= simulationNodes.length) {
        currentSimIndex = 0;
    }
    runSimulation();
}

// --- 4. MOTOR DE BANCO DE DADOS LOCAL (LOCALSTORAGE) ---
function initEvidenceForm() {
    const evForm = document.getElementById('evidence-form');
    if (!evForm) return;

    evForm.addEventListener('submit', function(e) {
        e.preventDefault();

        // Captura os dados digitados no terminal
        const target = document.getElementById('ev-target').value;
        const vector = document.getElementById('ev-vector').value;
        const body = document.getElementById('ev-body').value;
        const timestamp = new Date().toLocaleString('pt-BR');

        const logPayload = { target, vector, body, timestamp };

        // Recupera registros anteriores ou cria uma array vazia
        let currentStorage = JSON.parse(localStorage.getItem('metaNetLogsV5')) || [];
        currentStorage.push(logPayload);
        
        // Salva de volta na memória do navegador
        localStorage.setItem('metaNetLogsV5', JSON.stringify(currentStorage));

        // Reseta os campos do formulário e atualiza a lista em tempo real
        evForm.reset();
        renderSystemLogs();
    });
}

function renderSystemLogs() {
    const logStreamBox = document.getElementById('log-stream-area');
    const logsAnchor = document.getElementById('logs-anchor');
    
    if (!logStreamBox || !logsAnchor) return;

    let currentStorage = JSON.parse(localStorage.getItem('metaNetLogsV5')) || [];
    
    if (currentStorage.length > 0) {
        logStreamBox.style.display = 'block';
        logsAnchor.innerHTML = '';
        
        // Exibe os logs do mais recente para o mais antigo (.reverse())
        currentStorage.reverse().forEach((log, index) => {
            logsAnchor.innerHTML += `
                <div style="background: rgba(255,255,255,0.01); border: 1px dashed rgba(57, 255, 20, 0.3); padding: 20px; margin-bottom: 15px; border-radius: 4px;">
                    <span style="color: var(--neon-pink)">[LOG_ENTRY #${currentStorage.length - index}]</span> - <span style="color: var(--text-muted)">${log.timestamp}</span><br>
                    <strong>ALVO/IP/REDE:</strong> <span style="color: var(--neon-blue)">${log.target}</span><br>
                    <strong>CLASSIFICAÇÃO:</strong> ${log.vector}<br>
                    <strong>EVIDÊNCIA COLETADA:</strong> <br>
                    <span style="color: #fff; font-family: sans-serif; display:block; margin-top:5px; background:#000; padding:10px; border-left: 2px solid var(--matrix-green)">"${log.body}"</span>
                </div>
            `;
        });
    } else {
        logStreamBox.style.display = 'none';
    }
}

function wipeLocalLogs() {
    if (confirm("Deseja expurgar permanentemente os metadados e provas contidos nesta sandbox local?")) {
        localStorage.removeItem('metaNetLogsV5');
        renderSystemLogs();
    }
}

// --- 5. DISPARO DE STARTUP (INICIALIZAÇÃO DO ECOSSISTEMA) ---
window.onload = function() {
    // Inicia e sincroniza o relógio
    updateClock();
    setInterval(updateClock, 1000);
    
    // Inicializa os submódulos da aplicação
    runSimulation();
    initEvidenceForm();
    renderSystemLogs();
};
