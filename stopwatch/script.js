class Stopwatch {
    constructor({ onTick, onStop }) {
        this.elapsedMs = 0;
        this.isRunning = false;
        this._startAt = 0;
        this._rafId = null;
        this.onTick = onTick;
        this.onStop = onStop;
    }

    start() {
        if (this.isRunning) return;
        this.isRunning = true;
        this._startAt = performance.now() - this.elapsedMs;
        this._tick();
    }

    _tick = () => {
        if (!this.isRunning) return;
        this.elapsedMs = performance.now() - this._startAt;
        this.onTick?.(this.getParts());
        this._rafId = requestAnimationFrame(this._tick);
    };

    stop() {
        if (!this.isRunning) return;
        cancelAnimationFrame(this._rafId);
        this.isRunning = false;
        this.onStop?.(this.getParts());
    }

    reset() {
        cancelAnimationFrame(this._rafId);
        this.isRunning = false;
        this.elapsedMs = 0;
        this.onTick?.(this.getParts());
    }

    getParts() {
        const totalMs = Math.floor(this.elapsedMs);
        const ms = Math.floor((totalMs % 1000) / 10);
        const totalSeconds = Math.floor(totalMs / 1000);
        const seconds = totalSeconds % 60;
        const minutes = Math.floor(totalSeconds / 60) % 60;
        const hours = Math.floor(totalSeconds / 3600);
        return { hours, minutes, seconds, ms };
    }

    format() {
        const { hours, minutes, seconds, ms } = this.getParts();
        return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}:${String(ms).padStart(2, '0')}`;
    }
}

const display = document.querySelector('[data-time-display]');
const buttons = document.querySelector('[data-controls]');

const updateView = ({ hours, minutes, seconds, ms }) => {
    display.querySelector('[data-part="hours"]').textContent = String(hours).padStart(2, '0');
    display.querySelector('[data-part="minutes"]').textContent = String(minutes).padStart(2, '0');
    display.querySelector('[data-part="seconds"]').textContent = String(seconds).padStart(2, '0');
    display.querySelector('[data-part="milliseconds"]').textContent = String(ms).padStart(2, '0');
};

const stopwatch = new Stopwatch({
    onTick: updateView,
    onStop: updateView,
});

function setRunningState(running) {
    const startBtn = buttons.querySelector('[data-action="start"]');
    const resetBtn = buttons.querySelector('[data-action="reset"]');

    startBtn.textContent = running ? 'Stop' : stopwatch.elapsedMs > 0 ? 'Resume' : 'Start';
    startBtn.classList.toggle('primary', !running);
    startBtn.classList.toggle('danger', running);
    resetBtn.disabled = running;
}

buttons.addEventListener('click', (event) => {
    const target = event.target.closest('button[data-action]');
    if (!target) return;
    const action = target.getAttribute('data-action');

    switch (action) {
    case 'start':
        if (stopwatch.isRunning) {
            stopwatch.stop();
        } else {
            stopwatch.start();
        }
        setRunningState(stopwatch.isRunning);
        break;
    case 'reset':
        stopwatch.reset();
        setRunningState(false);
        break;
    default:
        break;
    }
});

document.addEventListener('keydown', (event) => {
    if (event.code === 'Space') {
        event.preventDefault();
        buttons.querySelector('[data-action="start"]').click();
    }
    if (event.key.toLowerCase() === 'r') {
        buttons.querySelector('[data-action="reset"]').click();
    }
});

updateView(stopwatch.getParts());
setRunningState(false);
