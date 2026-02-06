// 数据存储键名
const 存储键名 = '记账数据';

// 当前统计周期
let 当前周期 = 'custom';

// 自定义选择的日期
let 自定义日期 = null;

// 正在编辑的记录ID
let 编辑中的记录ID = null;

// 初始化应用
function 初始化应用() {
    设置默认日期();
    绑定事件();

    // 默认显示日历选择区域
    document.getElementById('日历选择区域').style.display = 'flex';

    更新统计();
}

// 设置默认日期为今天
function 设置默认日期() {
    const 今天 = new Date().toISOString().split('T')[0];
    document.getElementById('日期输入').value = 今天;
    document.getElementById('查看日期选择').value = 今天;
    自定义日期 = 今天;
}

// 绑定事件
function 绑定事件() {
    // 添加按钮
    document.getElementById('添加按钮').addEventListener('click', 添加记录);

    // 统计周期切换
    document.querySelectorAll('.切换按钮').forEach(按钮 => {
        按钮.addEventListener('click', function() {
            document.querySelectorAll('.切换按钮').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            当前周期 = this.dataset.period;

            // 显示/隐藏日历选择区域
            const 日历区域 = document.getElementById('日历选择区域');
            if (当前周期 === 'custom') {
                日历区域.style.display = 'flex';
            } else {
                日历区域.style.display = 'none';
            }

            更新统计();
        });
    });

    // 日历选择器变化
    document.getElementById('查看日期选择').addEventListener('change', function() {
        自定义日期 = this.value;
        更新统计();
    });

    // 回车添加/更新
    document.getElementById('金额输入').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            添加记录();
        }
    });

    document.getElementById('项目输入').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            document.getElementById('金额输入').focus();
        }
    });
}

// 获取存储的记录
function 获取记录() {
    const 数据 = localStorage.getItem(存储键名);
    return 数据 ? JSON.parse(数据) : [];
}

// 保存记录
function 保存记录(记录数组) {
    localStorage.setItem(存储键名, JSON.stringify(记录数组));
}

// 添加或更新记录
function 添加记录() {
    const 项目输入 = document.getElementById('项目输入');
    const 金额输入 = document.getElementById('金额输入');
    const 日期输入 = document.getElementById('日期输入');
    const 添加按钮 = document.getElementById('添加按钮');

    const 项目 = 项目输入.value.trim();
    const 金额 = parseFloat(金额输入.value);
    const 日期 = 日期输入.value;

    if (!项目) {
        alert('请输入项目名称');
        return;
    }

    if (!金额 || 金额 <= 0) {
        alert('请输入有效金额');
        return;
    }

    if (!日期) {
        alert('请选择日期');
        return;
    }

    const 记录数组 = 获取记录();

    if (编辑中的记录ID) {
        // 更新现有记录
        const 索引 = 记录数组.findIndex(记录 => 记录.id === 编辑中的记录ID);
        if (索引 !== -1) {
            记录数组[索引] = {
                id: 编辑中的记录ID,
                项目: 项目,
                金额: 金额,
                日期: 日期
            };
        }
        保存记录(记录数组);
        取消编辑();
    } else {
        // 添加新记录
        const 记录 = {
            id: Date.now(),
            项目: 项目,
            金额: 金额,
            日期: 日期
        };
        记录数组.push(记录);
        保存记录(记录数组);

        // 清空输入
        项目输入.value = '';
        金额输入.value = '';
    }

    项目输入.focus();
    更新统计();
}

// 删除记录
function 删除记录(id) {
    if (!confirm('确定要删除这条记录吗？')) {
        return;
    }

    let 记录数组 = 获取记录();
    记录数组 = 记录数组.filter(记录 => 记录.id !== id);
    保存记录(记录数组);

    // 如果正在编辑的记录被删除了，取消编辑状态
    if (编辑中的记录ID === id) {
        取消编辑();
    }

    更新统计();
}

// 编辑记录
function 编辑记录(id) {
    const 记录数组 = 获取记录();
    const 记录 = 记录数组.find(r => r.id === id);

    if (!记录) {
        return;
    }

    // 填充表单
    document.getElementById('项目输入').value = 记录.项目;
    document.getElementById('金额输入').value = 记录.金额;
    document.getElementById('日期输入').value = 记录.日期;

    // 设置编辑状态
    编辑中的记录ID = id;

    // 更新按钮文本
    const 添加按钮 = document.getElementById('添加按钮');
    添加按钮.textContent = '✅ 更新记录';
    添加按钮.classList.add('编辑中');

    // 添加取消按钮（如果还没有）
    if (!document.getElementById('取消按钮')) {
        const 取消按钮 = document.createElement('button');
        取消按钮.id = '取消按钮';
        取消按钮.className = '取消按钮';
        取消按钮.textContent = '❌ 取消';
        取消按钮.onclick = 取消编辑;
        添加按钮.parentNode.appendChild(取消按钮);
    }

    // 滚动到顶部
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 取消编辑
function 取消编辑() {
    编辑中的记录ID = null;

    // 清空表单
    document.getElementById('项目输入').value = '';
    document.getElementById('金额输入').value = '';
    设置默认日期();

    // 恢复按钮文本
    const 添加按钮 = document.getElementById('添加按钮');
    添加按钮.textContent = '➕ 添加记录';
    添加按钮.classList.remove('编辑中');

    // 移除取消按钮
    const 取消按钮 = document.getElementById('取消按钮');
    if (取消按钮) {
        取消按钮.remove();
    }
}

// 格式化日期显示
function 格式化日期(日期字符串) {
    const 日期 = new Date(日期字符串);
    const 今天 = new Date();
    const 明天 = new Date(今天);
    明天.setDate(明天.getDate() + 1);
    const 昨天 = new Date(今天);
    昨天.setDate(昨天.getDate() - 1);

    if (日期字符串 === 今天.toISOString().split('T')[0]) {
        return '今天 ' + 日期.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric', weekday: 'short' });
    } else if (日期字符串 === 昨天.toISOString().split('T')[0]) {
        return '昨天 ' + 日期.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric', weekday: 'short' });
    } else if (日期字符串 === 明天.toISOString().split('T')[0]) {
        return '明天 ' + 日期.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric', weekday: 'short' });
    }

    return 日期.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' });
}

// 加载并显示记录（已废弃，使用筛选并显示记录代替）
function 加载记录() {
    // 此函数已由 筛选并显示记录 函数替代
    // 保留此函数以避免向后兼容性问题
}

// HTML 转义防止 XSS
function 转义HTML(文本) {
    const div = document.createElement('div');
    div.textContent = 文本;
    return div.innerHTML;
}

// 获取周期开始日期
function 获取周期开始日期(周期) {
    const 今天 = new Date();
    今天.setHours(0, 0, 0, 0);

    switch (周期) {
        case 'day':
            return 今天;

        case 'week':
            const 周开始 = new Date(今天);
            const 周几 = 今天.getDay();
            周开始.setDate(今天.getDate() - 周几);
            return 周开始;

        case 'month':
            return new Date(今天.getFullYear(), 今天.getMonth(), 1);

        case 'year':
            return new Date(今天.getFullYear(), 0, 1);

        default:
            return 今天;
    }
}

// 获取周期结束日期
function 获取周期结束日期(周期) {
    const 今天 = new Date();
    今天.setHours(23, 59, 59, 999);

    switch (周期) {
        case 'day':
            return 今天;

        case 'week':
            const 周结束 = new Date(今天);
            const 周几 = 今天.getDay();
            周结束.setDate(今天.getDate() + (6 - 周几));
            return 周结束;

        case 'month':
            return new Date(今天.getFullYear(), 今天.getMonth() + 1, 0, 23, 59, 59, 999);

        case 'year':
            return new Date(今天.getFullYear(), 11, 31, 23, 59, 59, 999);

        default:
            return 今天;
    }
}

// 更新统计
function 更新统计() {
    const 记录数组 = 获取记录();
    let 开始日期;
    let 结束日期;
    let 标签文本 = '';

    switch (当前周期) {
        case 'day':
            开始日期 = 获取周期开始日期('day');
            结束日期 = 获取周期结束日期('day');
            标签文本 = '今日支出：';
            break;
        case 'week':
            开始日期 = 获取周期开始日期('week');
            结束日期 = 获取周期结束日期('week');
            标签文本 = '本周支出：';
            break;
        case 'month':
            开始日期 = 获取周期开始日期('month');
            结束日期 = 获取周期结束日期('month');
            标签文本 = '本月支出：';
            break;
        case 'year':
            开始日期 = 获取周期开始日期('year');
            结束日期 = 获取周期结束日期('year');
            标签文本 = '今年支出：';
            break;
        case 'custom':
            if (自定义日期) {
                开始日期 = new Date(自定义日期);
                开始日期.setHours(0, 0, 0, 0);
                结束日期 = new Date(自定义日期);
                结束日期.setHours(23, 59, 59, 999);
                标签文本 = 格式化日期(自定义日期) + ' 支出：';
            } else {
                开始日期 = 获取周期开始日期('day');
                结束日期 = 获取周期结束日期('day');
                标签文本 = '今日支出：';
            }
            break;
        default:
            开始日期 = 获取周期开始日期('day');
            结束日期 = 获取周期结束日期('day');
            标签文本 = '今日支出：';
    }

    let 总金额 = 0;

    记录数组.forEach(记录 => {
        const 记录日期 = new Date(记录.日期);
        if (记录日期 >= 开始日期 && 记录日期 <= 结束日期) {
            总金额 += 记录.金额;
        }
    });

    document.getElementById('总金额').textContent = '¥' + 总金额.toFixed(2);
    document.getElementById('统计标签').textContent = 标签文本;

    // 更新列表显示，只显示当前筛选范围内的记录
    筛选并显示记录(开始日期, 结束日期);
}

// 筛选并显示记录
function 筛选并显示记录(开始日期, 结束日期) {
    const 记录数组 = 获取记录();
    const 列表容器 = document.getElementById('记录列表');
    const 空状态 = document.getElementById('空状态');

    // 筛选指定日期范围内的记录
    const 筛选后记录 = 记录数组.filter(记录 => {
        const 记录日期 = new Date(记录.日期);
        return 记录日期 >= 开始日期 && 记录日期 <= 结束日期;
    });

    if (筛选后记录.length === 0) {
        列表容器.innerHTML = '';
        空状态.style.display = 'block';
        return;
    }

    空状态.style.display = 'none';

    // 按日期排序（最新的在前）
    const 排序后记录 = 筛选后记录.sort((a, b) => new Date(b.日期) - new Date(a.日期));

    // 生成 HTML
    let html = '';
    const 今天日期 = new Date().toISOString().split('T')[0];

    排序后记录.forEach(记录 => {
        const 是今天 = 记录.日期 === 今天日期 ? '今天' : '';
        html += `
            <div class="记录项 ${是今天}">
                <div class="记录信息">
                    <div class="记录项目">${转义HTML(记录.项目)}</div>
                    <div class="记录日期">${格式化日期(记录.日期)}</div>
                </div>
                <div class="记录金额">¥${记录.金额.toFixed(2)}</div>
                <div class="操作按钮组">
                    <button class="编辑按钮" onclick="编辑记录(${记录.id})">编辑</button>
                    <button class="删除按钮" onclick="删除记录(${记录.id})">删除</button>
                </div>
            </div>
        `;
    });

    列表容器.innerHTML = html;
}

// 页面加载时初始化
document.addEventListener('DOMContentLoaded', 初始化应用);
