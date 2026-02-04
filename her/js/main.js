window.addEventListener('DOMContentLoaded', function() {

    // ==========================================
    // 1. CONFIGURACIÓN GLOBAL Y VARIABLES
    // ==========================================
    const emotionParticles = [];
    let MAX_PARTICLES = 70;

    const LOW_END_MODE = navigator.hardwareConcurrency <= 2;

if (LOW_END_MODE) {
    MAX_PARTICLES = 40;
}


    
    // Variables de tiempo y animación
    let t = 0;
    let visualT = 0;
    let lastTime = performance.now();
    
    // Variables de estado de la flor
    let hueBase = 210;
    let smoothHue = hueBase;
    let smoothSpin = 0;
    let smoothTilt = -32;
    let smoothRoll = 0;
    let smoothScale = 1;
    const hueOffset = -20;
    let masterHue = 210;
    const CYCLE_DURATION = 60; 

    // Variable compartida para reactividad al audio
    let audioEnergy = 0; 

    // ==========================================
    // 2. CREACIÓN DE LA FLOR (DOM)
    // ==========================================
    var doc = document,
        flower = doc.querySelector('.flower'),
        maxParts = 20,
        maxPetals = 6,
        partsFontStep = 25 / maxParts;

    if (flower) {
        createFlower();
    }

    function createFlower() {
        var angle = 360 / maxPetals;
        for (var i = 0; i < maxPetals; i++) {
            var petal = createPetal();
            var currAngle = angle * i + 'deg';
            // Corrección: Uso de backticks
            var transform = `transform: rotateY(${currAngle}) rotateX(-30deg) translateZ(9vmin)`;
            petal.setAttribute('style', transform);
            flower.appendChild(petal);
        }
    }

    function createPetal() {
        var box = createBox(null, 0),
            petal = doc.createElement('div');
        petal.classList.add('petal');
        for (var i = 1; i <= maxParts; i++) {
            box = createBox(box, i);
        }
        petal.appendChild(box);
        return petal;
    }

    function createBox(box, pos) {
        var fontSize = partsFontStep * (maxParts - pos) + 'vmin',
            half = maxParts / 2,
            bright = '50';
        
        if (pos < half + 1) {
            fontSize = partsFontStep * pos + 'vmin';
        } else {
            bright = 10 + 40 / half * (maxParts - pos);
        }
        
        // Corrección: Sintaxis de string template
        var color = `hsl(${320 + hueOffset + (30 * pos / maxParts)}, ${70 + (20 * pos / maxParts)}%, ${bright}%)`;
        
        var newShape = doc.createElement('div');
        newShape.classList.add('shape');
        
        var newBox = doc.createElement('div');
        newBox.classList.add('box');
        newBox.setAttribute('style', `color: ${color}; font-size: ${fontSize}`);
        
        if (box) newBox.appendChild(box);
        newBox.appendChild(newShape);
        return newBox;
    }

    // ==========================================
    // 3. FONDO DE GALAXIA (INICIAL)
    // ==========================================
    function drawGalaxy() {
        var canvas = document.getElementById('galaxy-canvas');
        if (!canvas) return;
        var ctx = canvas.getContext('2d');

        function resize() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
        resize();
        window.addEventListener('resize', resize);

        var stars = [],
            numStars = 120;
        
        for (var i = 0; i < numStars; i++) {
            stars.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                r: Math.random() * 1.5 + 0.5,
                dx: (Math.random() - 0.5) * 0.7,
                dy: (Math.random() - 0.5) * 0.7,
                alpha: Math.random() * 0.5 + 0.5
            });
        }

        function animate() {
            // Nota: Este animate es solo para el fondo estático inicial
            // Si el botón se presiona, animateGalaxy tomará el control
            if(canvas.dataset.active === "true") return; 

            ctx.clearRect(0, 0, canvas.width, canvas.height);
            for (var i = 0; i < stars.length; i++) {
                var s = stars[i];
                ctx.save();
                ctx.globalAlpha = s.alpha;
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(255,182,193,0.9)';
                ctx.shadowColor = '#ffb6d5';
                ctx.shadowBlur = 2;
                ctx.fill();
                ctx.restore();
                s.x += s.dx;
                s.y += s.dy;
                if (s.x < 0 || s.x > canvas.width) s.dx *= -1;
                if (s.y < 0 || s.y > canvas.height) s.dy *= -1;
            }
            requestAnimationFrame(animate);
        }
        animate();
    }
    
    // Iniciar galaxia de fondo
    drawGalaxy();

    // ==========================================
    // 4. INTERFAZ DE USUARIO (BOTÓN Y TEXTOS)
    // ==========================================
    var mainContent = document.getElementById('main-content');
    if (mainContent) mainContent.style.display = '';

    // Efecto typing en el botón
    var startBtn = document.getElementById('start-btn');
    var btnText = 'Presioname';

    
    if (startBtn) {
        startBtn.textContent = '';
        startBtn.disabled = true;
        let iBtn = 0;

        function typeBtn() {
            if (iBtn < btnText.length) {
                startBtn.textContent += btnText.charAt(iBtn);
                iBtn++;
                setTimeout(typeBtn, 90);
            } else {
                startBtn.disabled = false;
            }
        }
        
        typeBtn();
    }

    

    const messages = [

        "Esta flor es para vos 💜",
        "Mi persona favorita en este universo",
        "Que tengas un muy lindo y feliz cumpleaños",
        "Te amo demasiado rulitos",
    ];

    var wrapper = document.querySelector('.wrapper');
    var msg = document.querySelector('.flower-message');
    var container = document.getElementById('start-btn-container');

    // Centrado del botón
    if (container) {
        container.style.position = 'fixed';
        container.style.top = '50%';
        container.style.left = '50%';
        container.style.transform = 'translate(-50%,-50%)';
        container.style.zIndex = '100';
    }

    // ==========================================
    // 5. EVENTO CLICK (INICIO DE LA EXPERIENCIA)
    // ==========================================
    if (startBtn) {
        startBtn.addEventListener('click', function() {
            var isMobile = window.innerWidth <= 600;

            // Ocultar botón y mostrar wrapper
            if (container) container.style.display = 'none';
            if (wrapper) wrapper.style.display = '';

            // --- AUDIO SETUP ---
            var music = document.getElementById('bg-music');
            var audioCtx, analyser, dataArray;

            if (music) {
                music.currentTime = 0;
                var playPromise = music.play();
                if (playPromise !== undefined) {
                    playPromise.catch(function(error) {
                        console.log('Autoplay bloqueado o error:', error);
                    });
                }
                
                // Web Audio API
                if (window.AudioContext || window.webkitAudioContext) {
                    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
                    var source = audioCtx.createMediaElementSource(music);
                    analyser = audioCtx.createAnalyser();
                    source.connect(analyser);
                    analyser.connect(audioCtx.destination);
                    analyser.fftSize = 64;
                    dataArray = new Uint8Array(analyser.frequencyBinCount);
                }
            }

            // --- CANVAS DINÁMICO ---
            setTimeout(function() {
                var galaxyCanvas = document.getElementById('galaxy-canvas');
                if(!galaxyCanvas) return;
                
                galaxyCanvas.dataset.active = "true"; // Detiene la animación estática anterior
                galaxyCanvas.style.display = '';
                galaxyCanvas.width = window.innerWidth;
                galaxyCanvas.height = window.innerHeight;
                
                var ctx = galaxyCanvas.getContext('2d');
                var numDots = isMobile ? 3 : 30; // Reducido para optimización
                var dots = [];
                var dotsToAdd = 0;
                var minDotSize = isMobile ? 0.5 : 0.7;
                var maxDotSize = isMobile ? 1.1 : 1.7;

                function addDot() {
                    if (dotsToAdd < numDots) {
                        let angle = Math.random() * 2 * Math.PI;
                        let radius = Math.random() * (galaxyCanvas.width / 2.2);
                        let x = galaxyCanvas.width / 2 + Math.cos(angle) * radius;
                        let y = galaxyCanvas.height / 2 + Math.sin(angle) * radius;
                        let speed = 0.2 + Math.random() * 0.7;
                        let dir = Math.random() * 2 * Math.PI;
                        let dotSize = minDotSize + Math.random() * (maxDotSize - minDotSize);
                        
                        dots.push({
                            x, y, r: dotSize, 
                            dx: Math.cos(dir) * speed, 
                            dy: Math.sin(dir) * speed, 
                            alpha: 0.5 + Math.random() * 0.5
                        });
                        dotsToAdd++;
                        setTimeout(addDot, 10);
                    }
                }
                addDot();

                function animateGalaxy() {
                    ctx.clearRect(0, 0, galaxyCanvas.width, galaxyCanvas.height);
                    let hue = smoothHue + 20;
                    let speedFactor = 1;

                    // Análisis de Audio para la Galaxia
                    if (analyser && dataArray) {
                        analyser.getByteFrequencyData(dataArray);
                        let avg = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
                        // Actualizamos variable global para la flor
                        audioEnergy = avg / 255; 
                        speedFactor = 0.7 + (audioEnergy * 2.5);
                    }

                    for (let dot of dots) {
                        ctx.beginPath();
                        ctx.arc(dot.x, dot.y, dot.r, 0, 2 * Math.PI);
                        // Corrección: Backticks
                        ctx.fillStyle = `hsla(${hue}, 70%, 65%, ${dot.alpha})`;
                        ctx.shadowColor = `hsla(${hue}, 70%, 65%, 0.6)`;
                        ctx.shadowBlur = 1;
                        ctx.fill();

                        dot.x += dot.dx * speedFactor;
                        dot.y += dot.dy * speedFactor;

                        if (dot.x < 0) dot.x = galaxyCanvas.width;
                        if (dot.x > galaxyCanvas.width) dot.x = 0;
                        if (dot.y < 0) dot.y = galaxyCanvas.height;
                        if (dot.y > galaxyCanvas.height) dot.y = 0;
                    }
                    requestAnimationFrame(animateGalaxy);
                }
                
                setTimeout(function() {
                    galaxyCanvas.style.opacity = '1';
                }, 50);
                
                animateGalaxy();

                // --- ANIMACIÓN DE MENSAJES Y CORAZÓN ---
                // Esta función se comparte para móvil y desktop
                function runMessageSequence() {
                     msg.style.display = '';
                     msg.style.opacity = isMobile ? 0 : 1;

                          const computedSize = window.getComputedStyle(msg).fontSize;
     msg.style.fontSize = computedSize;
                     
                     if(isMobile) {
                        setTimeout(() => msg.style.opacity = 1, 100);
                     }

                     let current = 0;
                     function typeText(text, cb) {
                         msg.textContent = '';
                         let i = 0;
                         function type() {
                             if (i < text.length) {
                                 msg.textContent += text.charAt(i);
                                 i++;
                                 setTimeout(type, 90);
                             } else if (cb) {
                                 setTimeout(cb, 1000);
                             }
                         }
                         type();
                     }

                     function showNext() {
                         if (current < messages.length) {
                             typeText(messages[current], function() {
                                 current++;
                                 showNext();
                             });
                         } else {
                             animateHeart();
                         }
                     }
                     showNext();
                }

                function animateHeart() {
                    var heartCenterX = galaxyCanvas.width / 2;
                    // Ajuste de posición del corazón basado en el mensaje
                    var heartCenterY = (msg.getBoundingClientRect().bottom || window.innerHeight/2) - galaxyCanvas.getBoundingClientRect().top + 80;
                    var heartSize = Math.min(galaxyCanvas.width, galaxyCanvas.height) / 7;
                    var heartPositions = [];

                    for (let i = 0; i < dots.length; i++) {
                        let t = Math.PI * 2 * (i / dots.length);
                        let x = heartCenterX + heartSize * 16 * Math.pow(Math.sin(t), 3);
                        let y = heartCenterY - heartSize * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
                        heartPositions.push({ x, y });
                    }

                    let steps = 14;
                    let step = 0;

                    function moveDotsToHeart() {
                        for (let i = 0; i < dots.length; i++) {
                            let dot = dots[i];
                            let target = heartPositions[i];
                            if(target) {
                                dot.x += (target.x - dot.x) / (steps - step + 1);
                                dot.y += (target.y - dot.y) / (steps - step + 1);
                            }
                        }
                        step++;
                        if (step < steps) {
                            requestAnimationFrame(moveDotsToHeart);
                        }
                    }
                    moveDotsToHeart();
                }

                // Manejo de carga móvil
                if (isMobile) {
                    setTimeout(function() {
                        var mobileLoader = document.getElementById('mobile-loader'); // Asumiendo ID
                        if (mobileLoader) mobileLoader.style.display = 'none';
                        runMessageSequence();
                    }, 1200);
                } else {
                    runMessageSequence();
                }

            }, 2000); // Fin setTimeout 2seg
        });
    }

    
    // ==========================================
    // 6. LÓGICA DE ANIMACIÓN DE LA FLOR Y COLORES
    // ==========================================

    function colorEmotion(hue, t, depth) {
        let pulse = 0;
        let glow = 0;
        let satBoost = 0;
        let lightBoost = 0;
        let scaleBoost = 0;

        // 🔴 ROJO
        if (hue > 345 || hue < 15) {
            const beat1 = Math.pow(Math.sin(t * 2.4), 2);
            const beat2 = Math.pow(Math.sin(t * 4.8), 2) * 0.7;
            pulse = beat1 + beat2;
            satBoost = 30;
            lightBoost = pulse * 14;
            scaleBoost = pulse * 0.06;
        }
        // 🟣 VIOLETA
        if (hue > 260 && hue < 300) {
            glow = 0.7 + Math.sin(t * 0.7) * 0.6;
            satBoost = 32;
            lightBoost = glow * 18;
        }
        // 🔵 AZUL
        if (hue > 200 && hue < 230) {
            pulse = Math.sin(t * 0.8 + depth * 6) * 1.2;
            lightBoost = pulse * 10;
        }
        // 🩵 CELESTE
        if (hue > 175 && hue <= 200) {
            pulse = Math.sin(t * 0.5 + depth * 4) * 0.9;
            lightBoost = pulse * 12;
        }
        // 🟢 VERDE
        if (hue > 110 && hue < 150) {
            pulse = Math.sin(t * 0.6) * 1.1;
            satBoost = 22;
            lightBoost = pulse * 8;
            scaleBoost = pulse * 0.04;
        }
        // 🤎 MARRÓN
        if (hue > 40 && hue < 45) {
            pulse = Math.sin(t * 0.25) * 0.3;
            satBoost = -10;
            lightBoost = pulse * 3;
        }
        return { pulse, glow, satBoost, lightBoost, scaleBoost };
    }

    

    function updateFlowerColors() {
        const boxes = flower.querySelectorAll('.box');
        boxes.forEach((box, i) => {
            const pos = i % maxParts;
            const depth = pos / maxParts;
            const baseHue = smoothHue + depth * 22 + Math.sin(visualT * 0.7 + pos * 0.25) * 14;
            const emotion = colorEmotion(baseHue, visualT, depth);
            const hue = baseHue;
            const saturation = 60 + depth * 30 + emotion.satBoost;
            const lightness = (depth < 0.5 ? 40 + depth * 28 : 65 - depth * 34) + emotion.lightBoost;

            // Corrección: Backticks
            box.style.color = `hsl(${hue}, ${saturation}%, ${lightness}%)`;

            // ✨ AURA VIOLETA
            if (emotion.glow > 0) {
                box.style.textShadow = `0 0 ${12 + emotion.glow * 28}px hsla(${hue}, 80%, 75%, ${emotion.glow})`;
            } else {
                box.style.textShadow = 'none';
            }

            // ❤️ ESCALA LOCAL
            if (emotion.scaleBoost > 0) {
                box.style.transform = `scale(${1 + emotion.scaleBoost})`;
            } else {
                box.style.transform = 'scale(1)';
            }
        });
    }

    // ==========================================
    // 7. SISTEMA DE PARTÍCULAS
    // ==========================================
    function spawnParticle(type, intensity = 1) {
        if (emotionParticles.length > MAX_PARTICLES) return;
        emotionParticles.push({
            type,
            x: 0,
            y: 0,
            z: 0,
            life: 1,
            size: 0.4 + Math.random() * 0.8 * intensity,
            angle: Math.random() * Math.PI * 2,
            speed: 0.15 + Math.random() * 0.3 * intensity
        });
    }

    function generateEffects() {
        // Generación de partículas basada en el color actual (Hue)
        const h = ((smoothHue % 360) + 360) % 360;
        
        // Usamos audioEnergy si hay música, sino default
        const intensity = audioEnergy > 0 ? audioEnergy + 0.4 : 1;

        if (h > 345 || h < 15) { // Rojo
            if (Math.random() < 0.3 * intensity) spawnParticle('red', intensity);
        } else if (h > 255 && h < 300) { // Violeta
            if (Math.random() < 0.15 * intensity) spawnParticle('violet', intensity * 0.6);
        } else if (h > 200 && h < 230) { // Azul
            if (Math.random() < 0.12 * intensity) spawnParticle('blue', intensity * 0.4);
        } else if (h > 175 && h < 200) { // Celeste
            if (Math.random() < 0.1 * intensity) spawnParticle('cyan', intensity * 0.3);
        } else if (h > 110 && h < 150) { // Verde
            if (Math.random() < 0.08 * intensity) spawnParticle('green', intensity * 0.25);
        } else if (h > 20 && h < 60) { // Marrón
            if (Math.random() < 0.03 * intensity) spawnParticle('brown', intensity * 0.15);
        }
    }

    function updateEmotionParticles() {
        // En un entorno 3D real usaríamos Z, pero aquí simularemos dispersión
        // Nota: Estas partículas necesitan ser renderizadas en algún lado. 
        // El código original solo actualizaba lógica pero no tenía un renderizador DOM específico para "emotionParticles".
        // Asumo que la lógica de render está implícita o faltaba, aquí mantenemos la lógica matemática.
        
        for(let i = emotionParticles.length - 1; i >= 0; i--) {
            let p = emotionParticles[i];
            p.life -= 0.015;
            p.angle += 0.02;
            p.x += Math.cos(p.angle) * p.speed;
            p.y += Math.sin(p.angle) * p.speed;
            
            if (p.type === 'cyan') p.y -= p.speed * 1.2;
            if (p.type === 'brown') p.y += p.speed * 0.5;
            
            if (p.life <= 0) {
                emotionParticles.splice(i, 1);
            }
        }
    }

    // ==========================================
    // 8. LOOP PRINCIPAL DE ANIMACIÓN
    // ==========================================
    function syncFlowerAnimation(now) {
        masterHue = 210 + Math.sin(visualT * 0.5) * 40;
        smoothHue += (masterHue - smoothHue) * 0.1;
        
        let rawDelta = (now - lastTime) / 1000;
        lastTime = now;
        rawDelta = Math.min(rawDelta, 0.05); // anti freeze
        
        t = (t + rawDelta) % CYCLE_DURATION;
        const cycleT = (t / CYCLE_DURATION) * Math.PI * 2;
        visualT += (cycleT - visualT) * 0.08;
        
        hueBase += rawDelta * 22;
        smoothHue += (hueBase - smoothHue) * 0.15;

        // Objetivos de movimiento
        const targetSpin = Math.sin(visualT * 1) * 12 + Math.sin(visualT * 0.5) * 6;
        const targetTilt = -32 + Math.sin(visualT * 0.75) * 10 + Math.sin(visualT * 0.25) * 5;
        const targetRoll = Math.sin(visualT * 0.5) * 4;
        const targetScale = 1 + Math.sin(visualT) * 0.012;

        const ease = 0.06;
        smoothSpin += (targetSpin - smoothSpin) * ease;
        smoothTilt += (targetTilt - smoothTilt) * ease;
        smoothRoll += (targetRoll - smoothRoll) * ease;
        smoothScale += (targetScale - smoothScale) * ease;

        if (flower) {
            // Corrección: Backticks
            flower.style.transform = `scale(${smoothScale}) rotateX(${smoothTilt}deg) rotateY(${smoothSpin}deg) rotateZ(${smoothRoll}deg)`;
            updateFlowerColors();
        }

        // Lógica de partículas (integrada al loop)
        generateEffects();
        updateEmotionParticles();

        requestAnimationFrame(syncFlowerAnimation);
    }

    // Iniciar loop principal
    requestAnimationFrame(syncFlowerAnimation);

});