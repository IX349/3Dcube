const blockTemplate = document.querySelector('.block'); // 获取一个块的全部，方便后续复制成27个块
const cube = document.querySelector('.cube');  // 获取魔方容器
const canvas = document.querySelector('.coordinate_axis');
const ctx = canvas.getContext('2d');   // 2d 画布的“画笔”，之后所有绘制都通过它

for (let i = -1; i <= 1; i++) {
    for (let j = -1; j <= 1; j++) {
        for (let k = -1; k <= 1; k++) {
            if (i === 0 && j === 0 && k === 0) continue; // 跳过中心块
            const clone = blockTemplate.cloneNode(true); // 克隆一个块，包括子节点（六个面）
            clone.style.transform = `translate3d(${i * 90}px, ${j * 90}px, ${k * 90}px)`; // 设置块的位置

            clone.dataset.x = i;  // 记录块的坐标，方便后续旋转
            clone.dataset.y = j;
            clone.dataset.z = k;
            clone.dataset.initial_x = i;   // 记录还原状态每个块对应的坐标，方便还原
            clone.dataset.initial_y = j;
            clone.dataset.initial_z = k;

            if (k !== 1)  clone.querySelector('.cover_front').style.background = '#1a1a1a';  // 如果不是最前面的面，就把颜色改成深色
            if (k !== -1) clone.querySelector('.cover_back').style.background = '#1a1a1a'; 
            if (i !== 1)  clone.querySelector('.cover_right').style.background = '#1a1a1a';
            if (i !== -1) clone.querySelector('.cover_left').style.background = '#1a1a1a';
            if (j !== -1) clone.querySelector('.cover_top').style.background = '#1a1a1a';
            if (j !== 1)  clone.querySelector('.cover_bottom').style.background = '#1a1a1a';

            cube.appendChild(clone); // 将克隆的块添加到魔方容器中
        }
    }
}
blockTemplate.remove(); // 移除原始块，只保留克隆的块，防止后续旋转时中间块无法旋转









function drawAxes() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);   // 先清掉上一帧                               这一段由AI辅助生成

    const m = new DOMMatrix(getComputedStyle(cube).transform);   // 魔方当前的 3D 旋转矩阵
    const cx = canvas.width / 2;    // 画布中心（三根轴都从这里出发）
    const cy = canvas.height / 2;
    const len = 50;                 // 轴画多长

    const axes = [
        { vx: m.m11, vy: m.m12, vz: m.m13, color: '#ff4d4f', name: 'x' },   // 红
        { vx: m.m21, vy: m.m22, vz: m.m23, color: '#52c41a', name: 'y' },   // 绿
        { vx: m.m31, vy: m.m32, vz: m.m33, color: '#4096ff', name: 'z' },   // 蓝
    ];

    for (const a of axes) {
        const ex = cx + a.vx * len;   // 端点 = 中心 + 方向 × 长度
        const ey = cy + a.vy * len;
        const toward = a.vz > 0;      // 正方向是否朝屏幕外（向着观众）

        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(ex, ey);
        ctx.strokeStyle = a.color;
        ctx.lineWidth = toward ? 2 : 1;
        ctx.setLineDash(toward ? [] : [4, 3]);   // 朝你实线，远离虚线
        ctx.stroke();
        ctx.setLineDash([]);

        const flat = Math.hypot(a.vx, a.vy) < 0.15;   // 轴几乎正对屏幕时投影缩成一个点
        if (flat) {   // 朝你的画大实心点，远离的画小空心点
            ctx.beginPath();
            ctx.arc(ex, ey, toward ? 4 : 2.5, 0, Math.PI * 2);
            if (toward) { ctx.fillStyle = a.color; ctx.fill(); }
            else { ctx.strokeStyle = a.color; ctx.lineWidth = 1; ctx.stroke(); }
        }

        ctx.fillStyle = a.color;
        ctx.font = '12px sans-serif';
        const lx = flat ? ex + 6 : ex + a.vx * 6 - 3;   // 字母放在端点外侧
        const ly = flat ? ey - 6 : ey + a.vy * 6 + 4;
        ctx.fillText(a.name, lx, ly);
    }

    ctx.beginPath();
    ctx.arc(cx, cy, 2, 0, Math.PI * 2);   // 中心一个小点，轴正对屏幕时会缩成点
    ctx.fillStyle = '#888';
    ctx.fill();
}






let viewTransform = 'rotateX(-20deg) rotateY(30deg)';
function applyView() {
    cube.style.transform = viewTransform;
    drawAxes();   // 按当前视角重画坐标轴
}
applyView();   // 先按默认角度摆好

let press = false;   // 是否正在按住鼠标（开关）
let startX = 0;      // 上一次的鼠标 x
let startY = 0;      // 上一次的鼠标 y

document.addEventListener('pointerdown', (e) => {
    e.preventDefault();  // 阻止浏览器把拖动当成选字/拖图
    press = true;  // 记录鼠标按下状态
    startX = e.clientX;  // 记录鼠标按下时的坐标
    startY = e.clientY;
});

document.addEventListener('pointermove', (e) => {
    if (!press) return;
    const dx = e.clientX - startX;  // 鼠标移动的距离
    const dy = e.clientY - startY;
    startX = e.clientX;  // 更新鼠标坐标
    startY = e.clientY;

    viewTransform = `rotateX(${-dy * 0.5}deg) rotateY(${dx * 0.5}deg) ` + viewTransform;  // 通过每次移动从新计算，来避免轴的旋转影响到魔方的旋转，保证魔方的旋转是相对于屏幕的，而不是相对于魔方当前的朝向

    applyView();  // 更新视角
});

document.addEventListener('pointerup', (e) => {
    press = false;  // 鼠标松开，停止旋转
    viewTransform = getComputedStyle(cube).transform; // 获取网页当前的 transform 样式，作为下一次旋转的基础，减少网页负担
    applyView();  // 更新视角
});

document.addEventListener('pointercancel', (e) => {
    press = false;  // 该死的浏览器把拖动当成一堆别的东西，不过没事，这样也能停止旋转
});








let animating = false;
const dur = 300;
const history = [] // 记录每一步旋转

async function turn(axis, layer, angle = 90, duration = dur) {   // axis: xyz  angle默认是90，也可为其他整数倍
    if (animating) return false;  // 动画期间阻止指令输入
    animating = true;

    const blocks = [...document.querySelectorAll(`.block[data-${axis}="${layer}"]`)] // 将选中的块存成列表
    const starts = blocks.map(block => block.style.transform);  // 记录原始数据
    const rad = angle * Math.PI / 180; // 转化为弧度制
    const c = Math.cos(rad), s = Math.sin(rad); // 方便后续做通用坐标转化

    for (const block of blocks) {
        const x = Number(block.dataset.x);  // 初始化坐标
        const y = Number(block.dataset.y);
        const z = Number(block.dataset.z);

        let nx, ny, nz;
        if (axis === 'x') {
            nx = x;
            ny = y * c - z * s; nz = z * c + y * s;
        }
        if (axis === 'y') {
            ny = y;
            nx = x * c + z * s; nz = z * c - x * s;
        }
        if (axis === 'z') {
            nz = z;
            nx = x * c - y * s; ny = y * c + x * s;
        }                                                  // 诱导公式更新坐标

        block.dataset.x = Math.round(nx);
        block.dataset.y = Math.round(ny);
        block.dataset.z = Math.round(nz);    // 更新坐标
    }
    const rotate = axis.toUpperCase();   // 大写，方便调用
    return new Promise((resolve) => {
        const t0 = performance.now();   // 记录开始旋转时的时间

        function frame(now) {   // 逐帧生成位置，达到动画的效果（这里用浏览器的默认补全会有点bug）
            const t = Math.min((now - t0) / duration, 1);
            for (let i = 0; i < blocks.length; i++) {
                blocks[i].style.transform = `rotate${rotate}(${angle * t}deg) ` + starts[i];  // for循环逐帧生成
            }
            if (t < 1) requestAnimationFrame(frame);  // 嵌套循环条件
            else {
                animating = false;
                history.push({axis, layer, angle});  // 将每一步以字典的形式记录下来
                highlight();       // 刷新高亮层
                resolve();    // 返回resolve的promise值，让下一步可以执行
            }
        }
        requestAnimationFrame(frame);  // 初始调用
    })
}








function recoverCube() {
    for (const block of document.querySelectorAll('.block')) {
        const x = block.dataset.initial_x;
        const y = block.dataset.initial_y;
        const z = block.dataset.initial_z;
        block.dataset.x = x;                  // 恢复初始坐标
        block.dataset.y = y;
        block.dataset.z = z;

        block.style.transform = `translate3d(${x * 90}px, ${y * 90}px, ${z * 90}px)`;   // 恢复初始位置
    }
    history.length = 0      // 常量不能直接 = [],用这个方式来清零
}







async function scramble() {
    if (animating) return;   // 防止人为转动
    recoverCube();    // 先还原

    let last = null;

    for (let i = 0; i < 20; i++) {
        let axis, layer, angle;
        do {
            axis = ['x', 'y', 'z'][Math.floor(Math.random() * 3)];     // 通过随机出012三种情况，来平均取xyz层（* 3表示从[0, 3)中取，floor表示向下取整）
            layer = Math.floor(Math.random() * 3 - 1);      // 随机层
            angle = [-180, -90, 90, 180][Math.floor(Math.random() * 4)];  // 随机角度
        } while (axis === last?.axis && layer === last?.layer);  // 防止同个面连续多次转

        last = {axis, layer};  // 记录下这一次的面转动
        await turn(axis, layer, angle);
    }
}
document.getElementById('scramble').addEventListener('click', scramble);








async function backtracking() {
    if (animating) return;      // 动画期间禁用回溯
    if (history.length === 0) return;   // 没有可回溯的步骤

    const steps = [...history].reverse();    // 不破坏history的同时，记录history的逆步骤
    const total_time = 3000;
    const per_step_time = Math.min(300, Math.max(30, total_time / steps.length));   // 设置单步还原的上下限

    for (const step of steps) {
        await turn(step.axis, step.layer, -step.angle, per_step_time);
    }
    history.length = 0;   // 还原后清空history
}
document.getElementById('backtracking').addEventListener('click', backtracking);













function highlight() {
    for (const b of document.querySelectorAll('.block')) {
        b.classList.remove('highlight');
    }

    const blocks = document.querySelectorAll('.block');
    for (const b of blocks) {
        if (Number(b.dataset[selected_axis]) !== selected_layer && selected_axis !== null) {
            b.classList.add('highlight');              // 给除了选中的面以外的块一个透明效果
        }
    }
}











let selected_axis = null;    // 选中的轴
let selected_layer = null;   // 选中的层
let selected_button = null;  // 选中的按钮，方便高亮相关操作

for (const btn of document.querySelectorAll('.layer_choose')) {
    btn.addEventListener('click', () => {
        if (selected_button === btn) {          // 再次点击取消选中
            btn.classList.remove('selected');  
            selected_button = null;
            selected_axis = null;
            selected_layer = null;
            highlight();
            return;
        }
        if (selected_button) selected_button.classList.remove('selected');   // 移除高亮
        btn.classList.add('selected');   // 添加高亮
        selected_button = btn;
        selected_axis = btn.dataset.axis;
        selected_layer = Number(btn.dataset.layer);
        highlight();
    })
}

for (const btn of document.querySelectorAll('.rotate_btn')) {
    btn.addEventListener(('click'), () =>{
        if (selected_axis === null || selected_layer === null) return;   // 没选中就不旋转
        turn(selected_axis, selected_layer, Number(btn.dataset.angle)); 
    })
}










document.addEventListener('keydown', (e) => {    // 键盘操作：数字键 7 8 9 / 4 5 6 / 1 2 3 对应 x / y / z 的 -1 0 1 层，Q / E 对应 -90° / +90°
    const number_map = {
        '7': 0, '8': 1, '9': 2,    // 数字键盘字典（值是 .layer_choose 列表中的下标）
        '4': 3, '5': 4, '6': 5,
        '1': 6, '2': 7, '3': 8
    };
    if (number_map[e.key] !== undefined) {    // 这个要写undifined，不然0（也就是按7）会被忽略
        document.querySelectorAll('.layer_choose')[number_map[e.key]].click();   // 调用click走之前的函数，querySelectorAll会返回一个字典
        return;
    }
    if (e.key === 'q' || e.key === 'Q') {
        document.querySelector('.rotate_btn[data-angle="-90"]').click();
    }
    if (e.key === 'e' || e.key === 'E') {
        document.querySelector('.rotate_btn[data-angle="90"]').click();
    }
})