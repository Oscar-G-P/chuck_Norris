const dataUrl = 'data.json';

function formatInteger(value) {
  return Number(value).toLocaleString('es-ES', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}

function renderReport(data) {
  const groupedByEmpresa = data.reduce((grouped, item) => {
    if (!grouped[item.Empresa]) {
      grouped[item.Empresa] = { total: 0, comparables: [] };
    }
    grouped[item.Empresa].total += item.Actual;
    grouped[item.Empresa].comparables.push(item);
    return grouped;
  }, {});

  const rows = Object.entries(groupedByEmpresa)
    .sort(([a], [b]) => a.localeCompare(b, 'es'))
    .map(([empresa, group]) => {
      const comparableRows = group.comparables
        .sort((a, b) => b.Actual - a.Actual)
        .map((item) => `
          <tr class="report-card__row report-card__row--nested">
            <td>${item.Comparable || item.Empresa}</td>
            <td>${formatInteger(item.Actual)}</td>
          </tr>
        `)
        .join('');

      return `
        <tr class="report-card__row report-card__row--group">
          <td>${empresa}</td>
          <td>${formatInteger(group.total)}</td>
        </tr>
        ${comparableRows}
      `;
    })
    .join('');

  const totalValue = Object.values(groupedByEmpresa).reduce((sum, group) => sum + group.total, 0);

  const reportCard = document.getElementById('reportCard');
  reportCard.innerHTML = `
    <table class="report-card__table">
      <thead>
        <tr>
          <th>Miles de €</th>
          <th>Actual</th>
        </tr>
      </thead>
      <tbody>
        ${rows}
        <tr class="report-card__row report-card__row--total">
          <td>TOTAL</td>
          <td>${formatInteger(totalValue)}</td>
        </tr>
      </tbody>
    </table>
  `;
}

async function fetchData() {
  const response = await fetch(dataUrl);
  if (!response.ok) {
    throw new Error('No se pudo cargar data.json');
  }
  const raw = await response.json();
  return raw.map((item) => ({
    Empresa: item.Empresa,
    Comparable: item.Comparable,
    Actual: Number(item.Actual) || 0,
  }));
}

async function init() {
  try {
    const data = await fetchData();
    renderReport(data);
  } catch (error) {
    const reportCard = document.getElementById('reportCard');
    reportCard.innerHTML = `<div class="report-card__loading">Error cargando los datos: ${error.message}</div>`;
    console.error(error);
  }
}

init();
