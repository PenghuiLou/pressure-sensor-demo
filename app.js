// 等待页面加载完成
window.addEventListener('load', function() {
    console.log('页面加载完成，开始初始化...');
    initApp();
});

function initApp() {
    // 检查Chart.js是否加载
    if (typeof Chart === 'undefined') {
        console.error('Chart.js 未加载！');
        document.getElementById('vitalSignChart').parentElement.innerHTML = 
            '<div style="text-align:center;padding:50px;color:#999;">图表加载失败，请刷新页面</div>';
        return;
    }
    
    console.log('Chart.js 已加载，初始化图表...');
    
    // 初始化图表
    const ctx = document.getElementById('vitalSignChart').getContext('2d');
    const maxDataPoints = 50;
    const labels = [];
    const data = [];

    // 初始化数据
    for (let i = 0; i < maxDataPoints; i++) {
        labels.push('');
        data.push(50);
    }

    const chart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: '压力值',
                data: data,
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4,
                pointRadius: 0,
                pointHoverRadius: 4,
                pointHoverBackgroundColor: '#667eea',
                pointHoverBorderColor: '#fff',
                pointHoverBorderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: {
                duration: 0
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    enabled: true,
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 10,
                    cornerRadius: 6,
                    displayColors: false,
                    callbacks: {
                        title: function() {
                            return '压力值';
                        },
                        label: function(context) {
                            return '数值: ' + context.parsed.y.toFixed(1);
                        }
                    }
                }
            },
            scales: {
                x: {
                    display: false
                },
                y: {
                    beginAtZero: true,
                    max: 100,
                    ticks: {
                        stepSize: 20,
                        color: '#999',
                        font: {
                            size: 11
                        }
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)',
                        drawBorder: false
                    }
                }
            },
            interaction: {
                intersect: false,
                mode: 'index'
            }
        }
    });

    // 模拟实时数据更新
    let time = 0;
    let isOnline = true;
    let isInBed = true;
    let isNormal = true;

    function generateBreathingWave(t) {
        // 模拟呼吸波形（正弦波 + 噪声）
        const baseWave = Math.sin(t * 0.1) * 20 + 50;
        const noise = (Math.random() - 0.5) * 10;
        const breathing = Math.sin(t * 0.05) * 15;
        return Math.max(0, Math.min(100, baseWave + noise + breathing));
    }

    function updateChart() {
        if (!isOnline) {
            // 离线状态，数据保持不变
            return;
        }

        time += 0.5;
        const newValue = generateBreathingWave(time);

        // 更新数据
        data.push(newValue);
        data.shift();

        chart.update('none');
        console.log('图表更新，新值:', newValue.toFixed(1));
    }

    function updateDeviceStatus() {
        const statusDot = document.getElementById('statusDot');
        const deviceStatus = document.getElementById('deviceStatus');

        if (isOnline) {
            statusDot.className = 'status-dot online';
            deviceStatus.textContent = '设备状态: 在线';
        } else {
            statusDot.className = 'status-dot offline';
            deviceStatus.textContent = '设备状态: 离线';
        }
    }

    function updateInBedStatus() {
        const inBedStatus = document.getElementById('inBedStatus');
        const vitalSignStatus = document.getElementById('vitalSignStatus');

        if (isInBed) {
            inBedStatus.textContent = '是';
            inBedStatus.className = 'result-value yes';
            vitalSignStatus.classList.remove('hidden');
        } else {
            inBedStatus.textContent = '否';
            inBedStatus.className = 'result-value no';
            vitalSignStatus.classList.add('hidden');
        }
    }

    function updateVitalSignStatus() {
        const vitalSignStatus = document.getElementById('vitalSignStatus');

        if (!isInBed) {
            vitalSignStatus.classList.add('hidden');
            return;
        }

        vitalSignStatus.classList.remove('hidden');

        if (isNormal) {
            vitalSignStatus.textContent = '正常';
            vitalSignStatus.className = 'result-value normal';
        } else {
            vitalSignStatus.textContent = '异常';
            vitalSignStatus.className = 'result-value abnormal';
        }
    }

    // 模拟状态变化（用于演示）
    function simulateStatusChange() {
        // 随机切换在线状态（10%概率）
        if (Math.random() < 0.1) {
            isOnline = !isOnline;
            updateDeviceStatus();
            console.log('设备状态变更为:', isOnline ? '在线' : '离线');
        }

        // 随机切换在床状态（5%概率）
        if (Math.random() < 0.05) {
            isInBed = !isInBed;
            updateInBedStatus();
            updateVitalSignStatus();
            console.log('在床状态变更为:', isInBed ? '是' : '否');
        }

        // 如果在床，随机切换生命体征状态（8%概率）
        if (isInBed && Math.random() < 0.08) {
            isNormal = !isNormal;
            updateVitalSignStatus();
            console.log('生命体征变更为:', isNormal ? '正常' : '异常');
        }
    }

    // 启动更新
    console.log('启动定时器...');
    setInterval(updateChart, 500); // 每500ms更新一次图表
    setInterval(simulateStatusChange, 3000); // 每3秒可能改变状态

    // 初始化
    updateDeviceStatus();
    updateInBedStatus();
    updateVitalSignStatus();

    console.log('初始化完成！图表应该正在实时更新...');

    // 点击设备状态可切换在线/离线（演示用）
    document.querySelector('.device-status').addEventListener('click', function() {
        isOnline = !isOnline;
        updateDeviceStatus();
    });

    // 点击"是否在床"可切换状态（演示用）
    document.getElementById('inBedStatus').parentElement.addEventListener('click', function() {
        isInBed = !isInBed;
        updateInBedStatus();
        updateVitalSignStatus();
    });

    // 点击"生命体征"可切换状态（演示用）
    document.getElementById('vitalSignStatus').parentElement.addEventListener('click', function() {
        if (isInBed) {
            isNormal = !isNormal;
            updateVitalSignStatus();
        }
    });
}