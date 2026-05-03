document.addEventListener("DOMContentLoaded", function () {
    const dropArea = document.getElementById('excel-drop-area');
    const fileInput = document.getElementById('fileInput');
    const excelTable = document.getElementById('excelTable');
    const tableContainer = document.getElementById('tableContainer');

    dropArea.addEventListener('click', () => fileInput.click());

    dropArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropArea.style.backgroundColor = "#e0e0e0";
    });

    dropArea.addEventListener('dragleave', () => {
        dropArea.style.backgroundColor = "#f9f9f9";
    });

    dropArea.addEventListener('drop', (e) => {
        e.preventDefault();
        dropArea.style.backgroundColor = "#f9f9f9";
        const file = e.dataTransfer.files[0];
        if (file) readExcelFile(file);
    });

    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) readExcelFile(file);
    });

    function readExcelFile(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, { type: 'array' });
            const sheetName = workbook.SheetNames[0];
            const sheet = workbook.Sheets[sheetName];
            const jsonSheet = XLSX.utils.sheet_to_json(sheet, { header: 1 });
            displayExcelSheet(jsonSheet);
        };
        reader.readAsArrayBuffer(file);
    }

    function displayExcelSheet(data) {
        excelTable.innerHTML = "";  // Clear existing content
        let thead = document.createElement('thead');
        let tbody = document.createElement('tbody');

        data.forEach((row, rowIndex) => {
            let tr = document.createElement('tr');
            row.forEach((cell, cellIndex) => {
                let td = document.createElement(rowIndex === 0 ? 'th' : 'td');
                td.textContent = cell || '';
                td.addEventListener('click', () => selectCell(td));
                tr.appendChild(td);
            });
            if (rowIndex === 0) thead.appendChild(tr);
            else tbody.appendChild(tr);
        });

        excelTable.appendChild(thead);
        excelTable.appendChild(tbody);
    }

    function selectCell(cell) {
        const selectedCells = excelTable.querySelectorAll('td.selected');
        selectedCells.forEach(cell => cell.classList.remove('selected'));
        cell.classList.add('selected');
        cell.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
    }
});




