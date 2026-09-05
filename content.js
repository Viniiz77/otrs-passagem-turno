(() => {

    const BUTTON_ID = "otrs-turnover-btn";

    if(document.getElementById(BUTTON_ID))
        return;

    const button = document.createElement("button");

    button.id = BUTTON_ID;
    button.textContent = "GERAR PASSAGEM DE TURNO";

    button.addEventListener("click", generateShiftReport);

    document.body.appendChild(button);

})();

function findTicketTable() {

    const tables = document.querySelectorAll("table");

    for(const table of tables) {

        const headers =
            [...table.querySelectorAll("th")]
            .map(th => th.innerText.trim().toLowerCase());

        const hasTicket =
            headers.some(h => h.includes("ticket"));

        const hasState =
            headers.some(h =>
                h.includes("estado") ||
                h.includes("state"));

        const hasTitle =
            headers.some(h =>
                h.includes("titulo") ||
                h.includes("title"));

        if(hasTicket && hasState && hasTitle)
            return table;
    }

    return null;
}

function getHeaderMap(table) {

    const map = {};

    const headers = table.querySelectorAll("th");

    headers.forEach((th,index)=>{

        const text =
            th.innerText.trim().toLowerCase();

        if(text.includes("ticket"))
            map.ticket=index;

        if(text.includes("idade") || text.includes("age"))
            map.idade=index;

        if(text.includes("titulo") || text.includes("title"))
            map.titulo=index;

        if(text.includes("estado") || text.includes("state"))
            map.estado=index;
    });

    return map;
}

function classifyState(state){

    const normalized = state.toLowerCase().trim();

    const groups = {
        "em agendamento":"EM AGENDAMENTO",
        "em atendimento":"EM ATENDIMENTO",
        "resolvido":"RESOLVIDOS"
    };

    return groups[normalized] || state.toUpperCase();
}

function generateShiftReport(){

    const table = findTicketTable();

    if(!table){

        alert("Tabela de chamados não encontrada.");
        return;
    }

    const headers = getHeaderMap(table);

    const rows =
        table.querySelectorAll("tbody tr");

    const data = [];

    rows.forEach(row=>{

        const cells =
            row.querySelectorAll("td");

        if(!cells.length)
            return;

        const ticket =
            cells[headers.ticket]?.innerText.trim()
            || "Não informado";

        const estado =
            cells[headers.estado]?.innerText.trim()
            || "Não informado";

        const tituloCell = cells[headers.titulo];

        const titulo =
            tituloCell?.querySelector("[title]")?.getAttribute("title")
            || tituloCell?.getAttribute("title")
            || tituloCell?.innerText.trim()
            || "Não informado";

        const idade =
            cells[headers.idade]?.innerText.trim()
            || "Não informado";

        data.push({
            ticket,
            estado,
            titulo,
            idade,
            categoria: classifyState(estado)
        });
    });

    buildModal(data);
}

function buildModal(data){

    const groups = {};

   data.forEach(ticket => {

    if(!groups[ticket.categoria]){
        groups[ticket.categoria] = [];
    }

    groups[ticket.categoria].push(ticket);

});

    const total = data.length;

    const soma = Object.values(groups)
    .reduce((acc, arr) => acc + arr.length, 0);

    if(soma !== total){

    alert(
        `Erro de validação.

        Total encontrado: ${total}
        Soma das categorias: ${soma}`
    );

    return;
}

    let report = "";

    report += "PASSAGEM DE TURNO\n\n";

    report += `TOTAL: ${total} CHAMADOS\n\n`;

   for (const category in groups) {

    report += `${category}: ${groups[category].length}\n`;

}

report += "\n";

    for(const category in groups){

        report +=
        "==================================================\n";

        report += `${category}\n\n`;

        report +=
        "==================================================\n\n";

        groups[category].forEach(item => {

            report += `- ${item.ticket} - ${item.titulo}\n`;

        });

    }

    createModal(
        report,
        total,
        groups
    );
}

function createModal(report,total,groups){

    const old =
        document.getElementById("otrs-modal");

    if(old)
        old.remove();

    const modal =
    document.createElement("div");

    modal.id="otrs-modal";

    let statsHTML = "";

    for (const category in groups) {

    statsHTML += `
        <p>${groups[category].length} - ${category}</p>
    `;

}

    modal.innerHTML=`

    <div class="otrs-content">

        <h2>PASSAGEM DE TURNO</h2>

        <div class="stats">

           

        </div>

        <textarea readonly>${report}</textarea>

        <div class="buttons">

            <button id="copyBtn">
                COPIAR PASSAGEM
            </button>

            <button id="closeBtn">
                FECHAR
            </button>

        </div>

    </div>
    `;

    document.body.appendChild(modal);

    document.getElementById("copyBtn")
    .onclick = ()=>{

        navigator.clipboard.writeText(report);

        alert("Passagem copiada.");
    };

    document.getElementById("closeBtn")
    .onclick = ()=>{

        modal.remove();
    };
}