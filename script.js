/**
 * GRACE 评分计算逻辑
 * 参考文献：Fox KAA, et al. BMJ. 2006;333(7578):1091
 */

// ============ GRACE 评分对照表 ============

// 年龄评分
function getAgeScore(age) {
    if (age === null || age === undefined || age === '' || isNaN(age)) return 0;
    const a = parseFloat(age);
    if (a < 30) return 0;
    if (a < 40) return 8;
    if (a < 50) return 25;
    if (a < 60) return 41;
    if (a < 70) return 58;
    if (a < 80) return 75;
    if (a < 90) return 91;
    return 100; // ≥ 90
}

// 心率评分
function getHeartRateScore(hr) {
    if (hr === null || hr === undefined || hr === '' || isNaN(hr)) return 0;
    const h = parseFloat(hr);
    if (h < 50) return 0;
    if (h < 60) return 3;
    if (h < 70) return 9;
    if (h < 80) return 15;
    if (h < 90) return 24;
    if (h < 100) return 38;
    if (h < 110) return 46;
    if (h < 120) return 55;
    if (h < 200) return 63;
    if (h < 250) return 73;
    return 0;
}

// 收缩压评分
function getSbpScore(sbp) {
    if (sbp === null || sbp === undefined || sbp === '' || isNaN(sbp)) return 0;
    const s = parseFloat(sbp);
    if (s < 50) return 58;
    if (s < 60) return 45;
    if (s < 70) return 35;
    if (s < 80) return 24;
    if (s < 90) return 17;
    if (s < 100) return 10;
    if (s < 110) return 7;
    if (s < 120) return 4;
    if (s < 130) return 2;
    if (s < 140) return 1;
    if (s < 150) return 0;
    if (s < 160) return 1;
    if (s < 170) return 3;
    if (s < 180) return 6;
    if (s < 190) return 9;
    if (s < 200) return 14;
    if (s < 220) return 19;
    if (s < 240) return 26;
    return 32;
}

// 肌酐评分
function getCreatinineScore(cr) {
    if (cr === null || cr === undefined || cr === '' || isNaN(cr)) return 0;
    const c = parseFloat(cr);
    if (c < 0.2) return 1;
    if (c < 0.4) return 3;
    if (c < 0.6) return 5;
    if (c < 0.8) return 7;
    if (c < 1.0) return 9;
    if (c < 1.2) return 12;
    if (c < 1.4) return 15;
    if (c < 1.6) return 18;
    if (c < 1.8) return 21;
    if (c < 2.0) return 25;
    if (c < 2.5) return 28;
    if (c < 3.0) return 32;
    if (c < 4.0) return 38;
    return 46;
}

// Killip 分级评分
function getKillipScore(k) {
    if (k === '1') return 0;
    if (k === '2') return 20;
    if (k === '3') return 39;
    if (k === '4') return 59;
    return 0;
}

// 风险分层
function getRiskLevel(total) {
    if (total <= 108) {
        return {
            level: 'low',
            label: '低危',
            inHospitalMortality: '< 1%',
            sixMonthMortality: '< 3%',
            recommendation: '低危患者预后良好，建议标准药物治疗并定期随访。可考虑早期出院计划。'
        };
    } else if (total <= 140) {
        return {
            level: 'medium',
            label: '中危',
            inHospitalMortality: '1-3%',
            sixMonthMortality: '3-8%',
            recommendation: '中危患者需密切监测，建议积极进行介入评估，强化药物治疗（双联抗血小板、他汀、ACEI/ARB、β受体阻滞剂）。'
        };
    } else {
        return {
            level: 'high',
            label: '高危',
            inHospitalMortality: '> 3%',
            sixMonthMortality: '> 8%',
            recommendation: '⚠️ 高危患者需高度重视，建议尽早行冠脉造影及血运重建，密切血流动力学监测，备好循环辅助装置（IABP/ECMO），多学科会诊。'
        };
    }
}

// 根据总分估算院内死亡率（参考 GRACE 院内死亡风险曲线）
function estimateInHospitalMortality(total) {
    // 简化的对数模型
    if (total <= 50) return '< 0.2%';
    if (total <= 70) return '0.2-0.5%';
    if (total <= 90) return '0.5-1%';
    if (total <= 108) return '1-2%';
    if (total <= 120) return '2-3%';
    if (total <= 140) return '3-5%';
    if (total <= 170) return '5-10%';
    if (total <= 200) return '10-20%';
    if (total <= 250) return '20-40%';
    return '> 40%';
}

// 根据总分估算 6 个月死亡率
function estimateSixMonthMortality(total) {
    if (total <= 50) return '< 1%';
    if (total <= 70) return '1-2%';
    if (total <= 90) return '2-3%';
    if (total <= 108) return '3-5%';
    if (total <= 120) return '5-8%';
    if (total <= 140) return '8-12%';
    if (total <= 170) return '12-20%';
    if (total <= 200) return '20-35%';
    if (total <= 250) return '35-55%';
    return '> 55%';
}

// ============ DOM 更新 ============

const fields = {
    age: { type: 'number', scoreFn: getAgeScore, label: 'age' },
    heartRate: { type: 'number', scoreFn: getHeartRateScore, label: 'heartRate' },
    sbp: { type: 'number', scoreFn: getSbpScore, label: 'sbp' },
    creatinine: { type: 'number', scoreFn: getCreatinineScore, label: 'creatinine' },
    killip: { type: 'radio', scoreFn: getKillipScore, label: 'killip' },
    cardiacMarkers: { type: 'radio', scoreFn: v => v === '1' ? 14 : 0, label: 'cardiacMarkers' },
    stDeviation: { type: 'radio', scoreFn: v => v === '1' ? 28 : 0, label: 'stDeviation' },
    cardiacArrest: { type: 'radio', scoreFn: v => v === '1' ? 39 : 0, label: 'cardiacArrest' }
};

function getFieldValue(key) {
    const field = fields[key];
    if (field.type === 'number') {
        const el = document.getElementById(key);
        return el ? el.value : '';
    } else {
        const checked = document.querySelector(`input[name="${key}"]:checked`);
        return checked ? checked.value : null;
    }
}

function updateFieldScore(key) {
    const field = fields[key];
    const value = getFieldValue(key);
    let score = 0;
    if (value !== '' && value !== null && value !== undefined) {
        score = field.scoreFn(value);
    }
    const displayEl = document.getElementById(`${key}-score`);
    if (displayEl) {
        displayEl.textContent = `${score} 分`;
        if (score > 0) {
            displayEl.classList.add('has-score');
        } else {
            displayEl.classList.remove('has-score');
        }
    }
    return score;
}

function calculateTotal() {
    let total = 0;
    Object.keys(fields).forEach(key => {
        total += updateFieldScore(key);
    });
    return total;
}

function updateResult() {
    const total = calculateTotal();

    // 总分
    document.getElementById('totalScore').textContent = total;

    // 风险分层
    const risk = getRiskLevel(total);
    const riskEl = document.getElementById('riskLevel');
    const riskValueEl = document.getElementById('riskValue');
    riskEl.className = 'risk-level ' + risk.level;
    riskValueEl.textContent = risk.label;

    // 死亡率
    document.getElementById('inHospitalMortality').textContent = estimateInHospitalMortality(total);
    document.getElementById('sixMonthMortality').textContent = estimateSixMonthMortality(total);

    // 临床建议
    document.getElementById('recommendationText').textContent = risk.recommendation;
}

// ============ 事件绑定 ============

document.addEventListener('DOMContentLoaded', () => {
    // 数字输入
    ['age', 'heartRate', 'sbp', 'creatinine'].forEach(key => {
        const el = document.getElementById(key);
        if (el) {
            el.addEventListener('input', updateResult);
        }
    });

    // 单选按钮
    ['killip', 'cardiacMarkers', 'stDeviation', 'cardiacArrest'].forEach(key => {
        const radios = document.querySelectorAll(`input[name="${key}"]`);
        radios.forEach(r => {
            r.addEventListener('change', updateResult);
        });
    });

    // 重置按钮
    document.getElementById('resetBtn').addEventListener('click', () => {
        Object.keys(fields).forEach(key => {
            if (fields[key].type === 'number') {
                const el = document.getElementById(key);
                if (el) el.value = '';
            } else {
                const radios = document.querySelectorAll(`input[name="${key}"]`);
                radios.forEach(r => r.checked = false);
            }
        });
        updateResult();
    });

    // 初始化
    updateResult();
});
