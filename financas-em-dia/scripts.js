
 // Finanças em Dia — Trabalho final de PWF

// Função auxiliar solicitada no enunciado.
function getById(id) {
    return document.getElementById(id);
}

const limiteMeses = 600;
let saldo = null;

function moeda(valor) {
    return valor.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    });
}

function resultado(id, mensagem, classe = 'neutro') {
    const elemento = getById(id);
    elemento.innerText = mensagem;
    elemento.classList.remove('positivo', 'negativo', 'neutro', 'erro');
    elemento.classList.add(classe);
}

// Retorna null quando o campo não contém um número válido.
function lerNumero(id, minimo, maximo = 1000000000000) {
    const campo = getById(id);
    const valor = Number(campo.value);

    if (!campo.value.trim() || isNaN(valor) || !Number.isFinite(valor) ||
        valor < minimo || valor > maximo || campo.validity.stepMismatch) {
        return null;
    }

    return valor;
}


// ==================================================
// PERSONALIZAÇÃO E APARÊNCIA
// ==================================================

getById('btnSaudacao').addEventListener('click', function () {
    const nome = getById('nome').value.trim();

    if (!nome) {
        resultado('resultadoNome', 'Informe seu nome.', 'erro');
        return;
    }

    getById('saudacao').innerText = 'Olá, ' + nome + '! Vamos organizar suas finanças?';
    resultado('resultadoNome', 'Seja bem-vindo(a)!', 'positivo');
});

getById('btnLimparNome').addEventListener('click', function () {
    getById('nome').value = '';
    getById('saudacao').innerText = 'Olá! Vamos organizar suas finanças?';
    resultado('resultadoNome', '');
});


// Alternância entre tema claro e escuro.

getById('btnTema').addEventListener('click', function () {
    const escuro = document.body.classList.toggle('tema-escuro');

    getById('btnTema').innerText = escuro ? 'Tema claro' : 'Tema escuro';
    getById('btnTema').setAttribute('aria-pressed', String(escuro));
});


// Mostrar ou ocultar informações.

getById('btnInformacoes').addEventListener('click', function () {
    const artigos = getById('artigos');

    artigos.hidden = !artigos.hidden;

    getById('btnInformacoes').innerText = artigos.hidden
        ? 'Mostrar informações'
        : 'Ocultar informações';

    getById('btnInformacoes').setAttribute('aria-expanded', String(!artigos.hidden));
});


// ==================================================
// 1 E 2 — SALDO E CLASSIFICAÇÃO FINANCEIRA
// ==================================================

function limparResumo() {
    saldo = null;

    resultado('resumoReceita', '—');
    resultado('resumoDespesa', '—');
    resultado('resumoSaldo', '—');
    resultado('resumoSituacao', 'Aguardando cálculo');
    resultado('resultadoCapacidade', '');
}

function calcularSaldo() {
    limparResumo();

    const receita = lerNumero('receita', 0);
    const despesa = lerNumero('despesa', 0);

    if (receita === null || despesa === null) {
        resultado(
            'resultadoOrcamento',
            'Informe receitas e despesas válidas, não negativas, com até duas casas decimais (máximo de R$ 1 trilhão).',
            'erro'
        );
        return;
    }

    // Usar centavos evita problemas de precisão na comparação com zero.
    saldo = (Math.round(receita * 100) - Math.round(despesa * 100)) / 100;

    let situacao, classe;

    if (saldo > 0) {
        situacao = 'Superávit';
        classe = 'positivo';

    } else if (saldo === 0) {
        situacao = 'Equilíbrio';
        classe = 'neutro';

    } else {
        situacao = 'Déficit';
        classe = 'negativo';
    }

    resultado('resumoReceita', moeda(receita));
    resultado('resumoDespesa', moeda(despesa));
    resultado('resumoSaldo', moeda(saldo), classe);
    resultado('resumoSituacao', situacao, classe);

    resultado(
        'resultadoOrcamento',
        'Saldo: ' + moeda(saldo) + '\nSituação: ' + situacao,
        classe
    );
}

getById('btnSaldo').addEventListener('click', calcularSaldo);


// Invalida o saldo quando os valores são alterados.

function invalidarSaldo() {
    limparResumo();
    resultado('resultadoOrcamento', '');
}

getById('receita').addEventListener('input', invalidarSaldo);
getById('despesa').addEventListener('input', invalidarSaldo);


// ==================================================
// 3 — CAPACIDADE DE ECONOMIA
// ==================================================

function verificarCapacidade() {
    const dividas = getById('dividas').value;
    const reserva = getById('reserva').value;
    const renda = getById('rendaExtra').value;

    if (saldo === null) {
        resultado(
            'resultadoCapacidade',
            'Calcule primeiro o orçamento mensal.',
            'erro'
        );
        return;
    }

    if ((dividas !== 'sim' && dividas !== 'nao') ||
        (reserva !== 'sim' && reserva !== 'nao') ||
        (renda !== 'sim' && renda !== 'nao')) {

        resultado(
            'resultadoCapacidade',
            'Responda todas as perguntas.',
            'erro'
        );
        return;
    }

    const possuiDividas = dividas === 'sim';

    if (saldo > 0 && !possuiDividas && (reserva === 'sim' || renda === 'sim')) {

        resultado(
            'resultadoCapacidade',
            'Apto a assumir uma nova meta, segundo a regra didática.',
            'positivo'
        );

    } else {

        resultado(
            'resultadoCapacidade',
            'Não apto segundo a regra didática. Revise seu saldo, dívidas, reserva e renda extra.',
            'negativo'
        );
    }
}

getById('btnCapacidade').addEventListener('click', verificarCapacidade);


// ==================================================
// 4 — RENDIMENTO MENSAL DO INVESTIMENTO
// ==================================================

function calcularRendimento() {
    const valor = lerNumero('valorInvestimento', 0.01);

    if (valor === null) {
        resultado(
            'resultadoRendimento',
            'Informe um investimento válido de R$ 0,01 a R$ 1 trilhão, com até duas casas decimais.',
            'erro'
        );
        return;
    }

    let taxa;

    // Taxas fictícias fornecidas pelo professor.

    switch (getById('modalidade').value) {

        case 'poupanca':
            taxa = 0.005;
            break;

        case 'cdb':
            taxa = 0.008;
            break;

        case 'lci':
            taxa = 0.007;
            break;

        default:
            resultado(
                'resultadoRendimento',
                'Selecione uma modalidade válida.',
                'erro'
            );
            return;
    }

    const rendimento = valor * taxa;

    resultado(
        'resultadoRendimento',
        'Rendimento: ' + moeda(rendimento) +
        '\nSaldo após um mês: ' + moeda(valor + rendimento),
        'positivo'
    );
}

getById('btnRendimento').addEventListener('click', calcularRendimento);


// ==================================================
// FUNÇÕES AUXILIARES PARA AS TABELAS
// ==================================================

function limparTabela(tipo) {
    getById('linhas' + tipo).innerText = '';
    getById('demonstrativo' + tipo).hidden = true;
}

function adicionarLinha(tipo, mes, valor) {
    const linha = getById('linhas' + tipo).insertRow();

    linha.insertCell().innerText = mes;
    linha.insertCell().innerText = moeda(valor);
}


// ==================================================
// 5 — EVOLUÇÃO DO INVESTIMENTO COM FOR
// ==================================================

// Juros compostos, sem novos depósitos.

function simularEvolucao() {
    limparTabela('Evolucao');

    const inicial = lerNumero('valorInicial', 0.01);
    const taxa = lerNumero('taxaMensal', 0, 100);
    const quantidade = lerNumero('meses', 1, limiteMeses);

    if (inicial === null || taxa === null ||
        quantidade === null || !Number.isInteger(quantidade)) {

        resultado(
            'resultadoEvolucao',
            'Informe um valor de R$ 0,01 a R$ 1 trilhão, taxa de 0 a 100% e um número inteiro de 1 a 600 meses. Use até duas casas decimais nos valores e na taxa.',
            'erro'
        );
        return;
    }

    const meses = parseInt(quantidade, 10);
    let acumulado = inicial;

    for (let mes = 1; mes <= meses; mes++) {

        acumulado = acumulado * (1 + taxa / 100);

        if (acumulado > Number.MAX_SAFE_INTEGER / 100) {

            limparTabela('Evolucao');

            resultado(
                'resultadoEvolucao',
                'O saldo ultrapassa o limite de precisão monetária. Reduza a taxa, o valor ou o prazo.',
                'erro'
            );
            return;
        }

        adicionarLinha('Evolucao', mes, acumulado);
    }

    getById('demonstrativoEvolucao').hidden = false;

    resultado(
        'resultadoEvolucao',
        'Saldo final: ' + moeda(acumulado) +
        '\nRendimento acumulado: ' + moeda(acumulado - inicial),
        taxa > 0 ? 'positivo' : 'neutro'
    );
}

getById('btnEvolucao').addEventListener('click', simularEvolucao);


// ==================================================
// 6 — META FINANCEIRA COM WHILE
// ==================================================

// Simulação sem juros, utilizando centavos inteiros.

function simularMeta() {
    limparTabela('Meta');

    const meta = lerNumero('valorMeta', 0.01);
    const deposito = lerNumero('depositoMensal', 0.01);

    if (meta === null || deposito === null) {

        resultado(
            'resultadoMeta',
            'Informe meta e depósito entre R$ 0,01 e R$ 1 trilhão, com até duas casas decimais.',
            'erro'
        );
        return;
    }

    const metaCentavos = Math.round(meta * 100);
    const depositoCentavos = Math.round(deposito * 100);

    let acumulado = 0;
    let mes = 0;

    while (acumulado < metaCentavos && mes < limiteMeses) {

        mes++;
        acumulado += depositoCentavos;

        adicionarLinha('Meta', mes, acumulado / 100);
    }

    getById('demonstrativoMeta').hidden = false;

    if (acumulado >= metaCentavos) {

        resultado(
            'resultadoMeta',
            'Meta alcançada!' +
            '\nDepósitos necessários: ' + mes +
            '\nTotal acumulado: ' + moeda(acumulado / 100),
            'positivo'
        );

    } else {

        resultado(
            'resultadoMeta',
            'Meta não atingida em 600 meses (limite da simulação).' +
            '\nTotal acumulado: ' + moeda(acumulado / 100) +
            '\nAinda faltam: ' + moeda((metaCentavos - acumulado) / 100),
            'negativo'
        );
    }
}

getById('btnMeta').addEventListener('click', simularMeta);


// ==================================================
// LIMPEZA INDIVIDUAL DOS SIMULADORES
// ==================================================

function limparSimulador(tipo) {

    getById('form' + tipo).reset();
    resultado('resultado' + tipo, '');

    if (tipo === 'Orcamento') {
        limparResumo();
    }

    if (tipo === 'Evolucao' || tipo === 'Meta') {
        limparTabela(tipo);
    }
}

getById('btnLimparOrcamento').addEventListener('click', function () {
    limparSimulador('Orcamento');
});

getById('btnLimparCapacidade').addEventListener('click', function () {
    limparSimulador('Capacidade');
});

getById('btnLimparRendimento').addEventListener('click', function () {
    limparSimulador('Rendimento');
});

getById('btnLimparEvolucao').addEventListener('click', function () {
    limparSimulador('Evolucao');
});

getById('btnLimparMeta').addEventListener('click', function () {
    limparSimulador('Meta');
});


// ==================================================
// LIMPEZA GERAL DOS SIMULADORES
// ==================================================

getById('btnLimparTudo').addEventListener('click', function () {

    limparSimulador('Orcamento');
    limparSimulador('Capacidade');
    limparSimulador('Rendimento');
    limparSimulador('Evolucao');
    limparSimulador('Meta');
});


// Impede que Enter recarregue a página em qualquer formulário.

document.querySelectorAll('#simuladores form').forEach(function (formulario) {

    formulario.addEventListener('submit', function (evento) {

        evento.preventDefault();
        formulario.querySelector('button').click();
    });
});
