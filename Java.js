// Data

const years = ['2020','2021','2022','2023','2024']

// Yearly % changes for each market

const growthData = {
    nasdaq: [18.5, 12.7, 8.2, 15.3, -10.0],
    nifty: [14.2, 10.4, 8.2, 8.9, -5.3],
    nikkei: [17.9,-4.1,9.8,10.5,-10.0],
    ftse: [16.2, 4.0, 8.2, 8.9, -8.4],
    sse: [13.4, 6.2, 7.1, 9.1, -6.5]
};

// Line color for each market

const colors = {
    nasdaq:'#38bdf8',
    nifty:'#22c55e',
    nikkei:'#f59e0b',
    ftse:'#818cf8', 
    sse:'#a855f7'
};

// convert yearly % into cumulative index

function makeIndex(data){
    let index = 100;
    let result = [];

    for (let percent of data){
        index *= (1 + percent/100);
        result.push(+index.toFixed(2));
    }

    return result;
}

// Build Cumulative index data for all market

const indexValues = {};
for (let name in growthData){
    indexValues[name] = makeIndex(growthData[name]);
}

// Main comparison line chart

const chartArea = document.getElementById('mainChart').getContext('2d');
const tooltipBox = document.getElementById('tooltip');
const avgBox = document.getElementById('avgText');

let lineChart = new Chart(chartArea,{
    type: 'line',
    data:{
        labels: years,
        datasets:[
            {
                label: 'NASDAQ',
                data: indexValues.nasdaq,
                borderColor: colors.nasdaq,
                backgroundColor: 'rgba(56,189,248,0.1)',
                tension: 0.3,
                pointRadius: 4,
                fill: true
            },
            {
                label: 'NIFTY 50',
                data: indexValues.nifty,
                borderColor: colors.nifty,
                backgroundColor: 'rgba(34,197,94,0.1)',
                tension: 0.3,
                pointRadius: 4,
                fill: true
            }
        ]
    },
    options:{
        plugins:{
            legend:{
                labels: {color: '#cfefff'}
            },
            tooltip: {enabled: false}
        },
        scales: {
            x: {
                ticks:{
                    color: '#9fbddf'
                },
                grid: {
                    color: 'rgba(255,255,255,0.03)'
                }
            }
        },
        onHover: (event, chartElement) => {
            if(chartElement.length) {
                let point = chartElement[0];
                let dataset = lineChart.data.datasets[point.datasetIndex];
                showTooltip(event, `${dataset.label} • ${years[point.index]} : ${dataset.data[point.index]}`);
            }else{
                hideTooltip();
            }
        }
    }
});

// Tool Tip

function showTooltip(event, text){
    tooltipBox.style.display = 'block';
    tooltipBox.innerText = text;

    const rect = chartArea.canvas.getBoundingClientRect();
    tooltipBox.style.left = (event.clientX - rect.left) + 'px';
    tooltipBox.style.top = (event.clientY - rect.top) + 'px';
}

function hideTooltip(){
    tooltipBox.style.display = 'none';
}


// DropDown Selection

const market1 = document.getElementById('marketA');
const market2 = document.getElementById('marketB');

function updateLineChart(){
    const m1 = market1.value;
    const m2 = market2.value;

    // Update Datasets

    lineChart.data.datasets[0].label = m1.toUpperCase();
    lineChart.data.datasets[0].data = indexValues[m1];
    lineChart.data.datasets[0].borderColor = colors[m1];
    lineChart.data.datasets[0].backgroundColor = `${colors[m1]}22`;

    lineChart.data.datasets[1].label = m2.toUpperCase();
    lineChart.data.datasets[1].data = indexValues[m2];
    lineChart.data.datasets[1].borderColor = colors[m2];
    lineChart.data.datasets[1].backgroundColor = `${colors[m2]}22`;

    // Remove old Averages
    lineChart.data.datasets = lineChart.data.datasets.filter(ds => !ds.label.includes('AVG:'));
    lineChart.update();
    avgBox.innerHTML = '';
}

market1.addEventListener('change',updateLineChart);
market2.addEventListener('change',updateLineChart);

// Average Growth Button

document.getElementById('avgBtn').addEventListener('click', () => {
    const m1 = market1.value;
    const m2 = market2.value;

    const avg1 = average(indexValues[m1]);
    const avg2 = average(indexValues[m2]);

    const totalGrowth1  = ((indexValues[m1][4] - indexValues[m1][0]) / indexValues[m1][0]) * 100;
    const totalGrowth2  = ((indexValues[m2][4] - indexValues[m2][0]) / indexValues[m2][0]) * 100;
   
// Remove old average lines

lineChart.data.datasets = lineChart.data.datasets.filter(ds => !ds.label.includes('AVG:'));

// Add new average Lines

lineChart.data.datasets.push({
    label: `AVG: ${m1.toUpperCase()}`,
    data: Array(5).fill(avg1),
    borderColor: colors[m1],
    borderDash: [6, 6],
    pointRadius: 0,
    borderWidth: 2,
    fill: false
});

lineChart.data.datasets.push({
    label: `AVG: ${m2.toUpperCase()}`,
    data: Array(5).fill(avg2),
    borderColor: colors[m2],
    borderDash: [6, 6],
    pointRadius: 0,
    borderWidth: 2,
    fill: false
});

lineChart.update();
avgBox.innerHTML = `
${m1.toUpperCase()} -> Avg: ${avg1.toFixed(1)} | Total Growth: ${totalGrowth1.toFixed(1)}%
${m2.toUpperCase()} -> Avg: ${avg2.toFixed(1)} | Total Growth: ${totalGrowth2.toFixed(1)}%
`;
});

function average(arr){
    return arr.reduce((sum, val) => sum + val, 0) / arr.length;
}

// Best and Worst Year Bar Charts
const allMarkets = Object.keys(growthData);
const bestValues = allMarkets.map(name => Math.max(...growthData[name]));
const worstValues = allMarkets.map(name => Math.min(...growthData[name]));

// Best performance Charts

new Chart(document.getElementById('bestChart'),{
    type: 'bar',
    data: {
        labels: allMarkets.map(name => name.toUpperCase()),
        datasets: [{data: bestValues,
             backgroundColor: allMarkets.map(name => colors[name]) }]
    },
    options: {
        plugins: {
            legend: {
                display: false
            }
        },
        scales: {
            x: {
                ticks: {
                    color: '#cfefff'
                }
            },
            y: {
                ticks: {
                    color: '#cfefff'
                }
            }
        }
    }
});

// Worst performance Charts

new Chart(document.getElementById('worstChart'),{
    type: 'bar',
    data: {
        labels: allMarkets.map(name => name.toUpperCase()),
        datasets: [{data: worstValues,
             backgroundColor: '#ef4444' }]
    },
    options: {
        plugins: {
            legend: {
                display: false
            }
        },
        scales: {
            x: {
                ticks: {
                    color: '#cfefff'
                }
            },
            y: {
                ticks: {
                    color: '#cfefff'
                }
            }
        }
    }
});

// Tables


const tableContainer = document.getElementById('tablesContainer');

for (let name of allMarkets){
    const box = document.createElement('div');
    box.className = 'market-table';

    const title = document.createElement('h3');
    title.textContent = name.toUpperCase();
    box.appendChild(title);

    const table= document.createElement('table');
    const headerRow= document.createElement('tr');
    headerRow.innerHTML = '<th>Year</th><th>% Change</th>';
    table.appendChild(headerRow);

    for (let i = 0; i < years.length; i++){
        const row = document.createElement('tr');
        const yearCell = document.createElement('td');
        const valueCell = document.createElement('td');
       
        yearCell.textContent = years[i];
        valueCell.textContent = (growthData[name][i] >= 0 ? '+' : '') + growthData[name][i].toFixed(1) + '%' ;
        valueCell.className = growthData[name][i] >= 0 ? 'pos' : 'neg';


        row.appendChild(yearCell);
        row.appendChild(valueCell);
        table.appendChild(row);
    }
    box.appendChild(table);
    tableContainer.appendChild(box);
}

// Default Selection

market1.value = 'nasdaq';
market2.value = 'nifty';
updateLineChart();