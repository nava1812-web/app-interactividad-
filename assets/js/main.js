function initRebote(N) {

    const canvas = document.getElementById("canvas3");
    let ctx = canvas.getContext("2d");

    const window_height = canvas.height = 400;
    const window_width = canvas.width = 500;

    let circles = [];

    let mouseX = 0;
    let mouseY = 0;

    let eliminados = 0;
    let total = 0;

    let nivel = 1;
    let maxNiveles = 8;
    let velocidadBase = 1;

    let tiempoNivel = 120; // segundos
    let tiempoRestante = tiempoNivel;
    let timer;

    const stats = document.getElementById("stats");

    // mouse
    canvas.addEventListener("mousemove", (e) => {
        let rect = canvas.getBoundingClientRect();
        mouseX = e.clientX - rect.left;
        mouseY = e.clientY - rect.top;
    });

    // click
    canvas.addEventListener("click", () => {
        circles.forEach(c => {
            let dx = mouseX - c.posX;
            let dy = mouseY - c.posY;
            let dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < c.radius) {
                c.disappearing = true;
            }
        });
    });

    class Circle {
        constructor(x, y, radius, text, speed) {
            this.posX = x;
            this.posY = y;
            this.radius = radius;
            this.baseColor = "green";
            this.color = this.baseColor;
            this.text = text;
            this.speed = speed;

            this.opacity = 1;
            this.disappearing = false;

            this.fillAmount = 0;
            this.popScale = 1;

            this.dx = (Math.random() * 2 - 1) * this.speed;
            this.dy = -(Math.random() * this.speed + 0.5);
        }

        draw(context) {
            context.save();
            context.globalAlpha = this.opacity;

            context.beginPath();

            context.fillStyle = `rgba(255,0,0,${this.fillAmount})`;
            context.arc(this.posX, this.posY, this.radius * this.popScale, 0, Math.PI * 2);
            context.fill();

            context.strokeStyle = this.color;
            context.stroke();

            context.fillStyle = "white";
            context.textAlign = "center";
            context.textBaseline = "middle";
            context.fillText(this.text, this.posX, this.posY);

            context.closePath();
            context.restore();
        }

        update(context) {

            let dxMouse = mouseX - this.posX;
            let dyMouse = mouseY - this.posY;
            let dist = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);

            this.color = dist < this.radius ? "red" : this.baseColor;

            // animación burbuja
            if (this.disappearing) {
                this.fillAmount += 0.05;
                if (this.fillAmount > 1) this.fillAmount = 1;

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

            // límites
            if (this.posX + this.radius > window_width) {
                this.posX = window_width - this.radius;
                this.dx *= -1;
            }

            if (this.posX - this.radius < 0) {
                this.posX = this.radius;
                this.dx *= -1;
            }

            if (this.posY - this.radius < 0) {
                this.posY = this.radius;
                this.dy *= -1;
            }

            if (this.posY + this.radius > window_height) {
                this.posY = window_height - this.radius;
                this.dy *= -1;
            }

            this.dx += (Math.random() - 0.5) * 0.1;

            this.draw(context);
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

                let distancia = Math.sqrt(dx * dx + dy * dy);
                let minDist = c1.radius + c2.radius;

                if (distancia < minDist) {

                    let angle = Math.atan2(dy, dx);
                    let overlap = minDist - distancia;

                    let moveX = Math.cos(angle) * overlap / 2;
                    let moveY = Math.sin(angle) * overlap / 2;

                    c1.posX -= moveX;
                    c1.posY -= moveY;

                    c2.posX += moveX;
                    c2.posY += moveY;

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

    function generarNivel() {
        circles = [];

        for (let i = 0; i < 10; i++) {
            let r = Math.random() * 15 + 10;

            let x = Math.random() * window_width;
            let y = window_height + Math.random() * 100;

            circles.push(new Circle(
                x,
                y,
                r,
                (i + 1).toString(),
                velocidadBase
            ));
        }

        total += 10;
        tiempoRestante = tiempoNivel;
    }

    function iniciarTimer() {
        clearInterval(timer);

        timer = setInterval(() => {
            tiempoRestante--;

            if (tiempoRestante <= 0) {
                avanzarNivel();
            }
        }, 1000);
    }

    function avanzarNivel() {
        if (nivel < maxNiveles) {
            nivel++;
            velocidadBase += 0.5;
            generarNivel();
            iniciarTimer();
        } else {
            clearInterval(timer);
            alert("🎉 Juego terminado");
        }
    }

    function actualizarStats() {
        let porcentaje = ((eliminados / total) * 100).toFixed(1);
        stats.innerText = `Nivel ${nivel} | Eliminados: ${eliminados} (${porcentaje}%) | Tiempo: ${tiempoRestante}s`;
    }

    function animate() {
        ctx.clearRect(0, 0, window_width, window_height);

        circles.forEach(c => c.update(ctx));

        detectarColisiones();

        circles = circles.filter(c => !c.dead);

        // pasar nivel si eliminas todos
        if (circles.length === 0) {
            avanzarNivel();
        }

        actualizarStats();

        requestAnimationFrame(animate);
    }

    generarNivel();
    iniciarTimer();
    animate();
}