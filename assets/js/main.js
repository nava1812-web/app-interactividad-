let gameRunning = false;

function startGame() {
    document.getElementById("startScreen").classList.remove("active");
    document.getElementById("gameScreen").classList.add("active");

    if (!gameRunning) {
        initRebote();
        gameRunning = true;
    }
}

function endGame(text, score) {
    document.getElementById("gameScreen").classList.remove("active");
    document.getElementById("endScreen").classList.add("active");

    document.getElementById("finalText").innerText = text;
    document.getElementById("finalScore").innerText = "Puntaje: " + score;
}

function initRebote() {

    const canvas = document.getElementById("canvas3");
    let ctx = canvas.getContext("2d");

    canvas.width = 500;
    canvas.height = 400;

    let circles = [];

    let mouseX = 0;
    let mouseY = 0;

    let nivel = 1;
    let maxNiveles = 8;
    let velocidadBase = 1;

    let eliminados = 0;
    let total = 0;
    let score = 0;

    let tiempoNivel = 120;
    let tiempoRestante = tiempoNivel;

    const stats = document.getElementById("stats");
    const timeBar = document.getElementById("timeBar");

    canvas.addEventListener("mousemove", (e) => {
        let rect = canvas.getBoundingClientRect();
        mouseX = e.clientX - rect.left;
        mouseY = e.clientY - rect.top;
    });

    canvas.addEventListener("click", () => {
        circles.forEach(c => {
            let dx = mouseX - c.posX;
            let dy = mouseY - c.posY;
            let dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < c.radius) {
                c.disappearing = true;
                score += 10;
            }
        });
    });

    class Circle {
        constructor(x, y, r, speed) {
            this.posX = x;
            this.posY = y;
            this.radius = r;

            this.baseColor = "green";
            this.color = this.baseColor;

            this.opacity = 1;
            this.disappearing = false;

            this.fillAmount = 0;
            this.popScale = 1;

            this.dx = (Math.random() * 2 - 1) * speed;
            this.dy = -(Math.random() * speed + 0.5);
        }

        draw() {
            ctx.save();
            ctx.globalAlpha = this.opacity;

            ctx.beginPath();

            ctx.fillStyle = `rgba(255,0,0,${this.fillAmount})`;
            ctx.arc(this.posX, this.posY, this.radius * this.popScale, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = this.color;
            ctx.stroke();

            ctx.closePath();
            ctx.restore();
        }

        update() {

            // hover
            let dx = mouseX - this.posX;
            let dy = mouseY - this.posY;
            let dist = Math.sqrt(dx * dx + dy * dy);

            this.color = dist < this.radius ? "red" : this.baseColor;

            // animación burbuja
            if (this.disappearing) {
                this.fillAmount += 0.05;
                this.popScale += 0.03;
                this.opacity -= 0.03;

                if (this.opacity <= 0) {
                    this.dead = true;
                    eliminados++;
                }
            }

            // movimiento
            this.posX += this.dx;
            this.posY += this.dy;

            // 🔥 límites corregidos
            if (this.posX + this.radius > canvas.width) {
                this.posX = canvas.width - this.radius;
                this.dx *= -1;
            }

            if (this.posX - this.radius < 0) {
                this.posX = this.radius;
                this.dx *= -1;
            }

            if (this.posY + this.radius > canvas.height) {
                this.posY = canvas.height - this.radius;
                this.dy *= -1;
            }

            if (this.posY - this.radius < 0) {
                this.posY = this.radius;
                this.dy *= -1;
            }

            // movimiento aleatorio
            this.dx += (Math.random() - 0.5) * 0.1;

            this.draw();
        }
    }

    // colisiones
    function detectarColisiones() {
        for (let i = 0; i < circles.length; i++) {
            for (let j = i + 1; j < circles.length; j++) {

                let c1 = circles[i];
                let c2 = circles[j];

                let dx = c2.posX - c1.posX;
                let dy = c2.posY - c1.posY;
                let dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < c1.radius + c2.radius) {

                    let tempDx = c1.dx;
                    let tempDy = c1.dy;

                    c1.dx = c2.dx;
                    c1.dy = c2.dy;

                    c2.dx = tempDx;
                    c2.dy = tempDy;
                }
            }
        }
    }

    // 🔥 GENERACIÓN CORREGIDA (DENTRO DEL CANVAS)
    function generarNivel() {
        circles = [];

        for (let i = 0; i < 10; i++) {
            let r = Math.random() * 15 + 10;

            let x = Math.random() * (canvas.width - r * 2) + r;
            let y = Math.random() * (canvas.height - r * 2) + r;

            circles.push(new Circle(x, y, r, velocidadBase));
        }

        total += 10;
        tiempoRestante = tiempoNivel;
    }

    function avanzarNivel() {
        if (nivel < maxNiveles) {
            nivel++;
            velocidadBase += 0.5;
            generarNivel();
        } else {
            endGame("🎉 Ganaste", score);
        }
    }

    function timer() {
        setInterval(() => {
            tiempoRestante--;

            timeBar.style.width = (tiempoRestante / tiempoNivel * 100) + "%";

            if (tiempoRestante <= 0) {
                avanzarNivel();
            }
        }, 1000);
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        circles.forEach(c => c.update());

        detectarColisiones();

        circles = circles.filter(c => !c.dead);

        if (circles.length === 0) {
            avanzarNivel();
        }

        stats.innerText = `Nivel ${nivel} | Score ${score} | Tiempo ${tiempoRestante}s`;

        requestAnimationFrame(animate);
    }

    generarNivel();
    timer();
    animate();
}