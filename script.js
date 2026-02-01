var canvas = document.getElementById('canvas');
        var ctx = canvas.getContext('2d');

        var ground = {
            x: 0,
            y: 450,
            width: 800,
            height: 30,
            color: '#b5b5b5',
            successColor: '#000',
            
            draw() {
                ctx.fillStyle = this.color;
                ctx.fillRect(this.x, this.y, this.width, this.height)
            }
        }

        // 기존 구름
        var cloud = new Image();
        cloud.src = 'public/cloud.svg';

        // 이미지가 로드되면 첫 화면을 다시 그리도록 설정
        cloud.onload = function() {
            init();
        };

        // 성공 시 구름
        var cloudSuc = new Image();
        cloudSuc.src = 'public/cloud-suc.svg';

        var clouds = [
            {
                x: 60,
                y: 180,
                width: 90,
                height: 44,
                img: cloud,
                draw() {
                    ctx.drawImage(this.img, this.x, this.y, this.width, this.height);
                }
            },
            {
                x: 230,
                y: 80,
                width: 90,
                height: 44,
                img: cloud,
                draw() {
                    ctx.drawImage(this.img, this.x, this.y, this.width, this.height);
                }
            },
            {
                x: 450,
                y: 160,
                width: 90,
                height: 44,
                img: cloud,
                draw() {
                    ctx.drawImage(this.img, this.x, this.y, this.width, this.height);
                }
            },
            {
                x: 650,
                y: 80,
                width: 90,
                height: 44,
                img: cloud,
                draw() {
                    ctx.drawImage(this.img, this.x, this.y, this.width, this.height);
                }
            }
        ]

        var box = {
            x : 0,
            y : 400,
            size : 50,
            angle : 0,
            color : '#b5b5b5',
            successColor : '#FF31AD',

            draw() {
                ctx.fillStyle = this.color;
                ctx.fillRect(this.x, this.y, this.size, this.size)
            },

            reset() {
                this.x = 0;
                this.y = 400;
            }
        }

        var obstacles = [
            {
                x : 220,
                y : 400,
                size: 50,
                color: '#b5b5b5',
                successColor: '#000',
                draw() {
                    ctx.beginPath();
                    // line이 만나는 지점 둥글게 설정(모서리)
                    ctx.lineJoin = 'round';
                    ctx.lineWidth = 10;
                    ctx.strokeStyle = this.color;
                    ctx.fillStyle = this.color;

                    // Draw Triangle
                    ctx.moveTo(this.x + this.size / 2, this.y) // 위쪽 중앙
                    ctx.lineTo(this.x + this.size, this.y + this.size) // 오른쪽 아래
                    ctx.lineTo(this.x, this.y + this.size) // 왼쪽 아래
                    ctx.closePath();

                    ctx.stroke(); // Stroke를 통해 둥글게 만듦
                    ctx.fill(); // 안쪽 색상 채우기
                }
            },
            {
                x : 500,
                y : 400,
                size: 50,
                color: '#b5b5b5',
                successColor: '#000',
                draw() {
                    ctx.beginPath();
                    // line이 만나는 지점 둥글게 설정(모서리)
                    ctx.lineJoin = 'round';
                    ctx.lineWidth = 10;
                    ctx.strokeStyle = this.color;
                    ctx.fillStyle = this.color;

                    // Draw Triangle
                    ctx.moveTo(this.x + this.size / 2, this.y) // 위쪽 중앙
                    ctx.lineTo(this.x + this.size, this.y + this.size) // 오른쪽 아래
                    ctx.lineTo(this.x, this.y + this.size) // 왼쪽 아래
                    ctx.closePath();

                    ctx.stroke(); // Stroke를 통해 둥글게 만듦
                    ctx.fill(); // 안쪽 색상 채우기
                }
            }
        ]

        // 장애물 충돌 감지
        function collision() {
            for (let obstacle of obstacles) {
                // 충돌 영역 축소를 위한 여백값 지정
                let buffer = 5;
                if (
                    // box 양쪽 끝이 장애물 끝에 닿으면
                    box.x < obstacle.x + obstacle.size - buffer &&
                    box.x + box.size > obstacle.x + buffer &&
                    box.y < obstacle.y + obstacle.size - buffer &&
                    box.y + box.size > obstacle.y + buffer
                ) {
                    // 부딪히면 멈춤
                    return true;
                }
            }
            return false;
        }

        // 성공 퍼포먼스 = box rotate
        function successPerformance() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // successPerformance 함수 안에서 실행
            canvas.classList.add('success');

            // 배경 그리기 (색이 변한 상태)
            ground.draw();
            clouds.forEach(cloud => cloud.draw());
            obstacles.forEach(obstacle => obstacle.draw());

            // box 그리기
            ctx.save();
            // 회전 중심을 박스 중앙으로 이동
            ctx.translate(box.x + box.size / 2, box.y + box.size / 2);
            ctx.rotate(box.angle * Math.PI / 180);
            
            ctx.fillStyle = box.color;
            // 중심이 이동되었으므로 사각형은 절반만큼 왼쪽/위로 당겨서 그림
            ctx.fillRect(-box.size / 2, -box.size / 2, box.size, box.size);
            ctx.restore();

            if (box.angle < 720) {
                box.angle += 10; // 회전 속도
                requestAnimationFrame(successPerformance);
            } else {
                alert("Mission Complete!");
            }
        }

        // 초기 상태
        var jumping = false;
        var frame = null;

        // Move Animation
        function move() {
            // 장애물 충돌 -> 이동 멈춤
            if (collision()) {
                cancelAnimationFrame(frame);
                frame = null;
                alert("Game Over...");
                return;
            }
            // Finish (목표지점 도달)
            if(box.x >= canvas.width - box.size) {
                cancelAnimationFrame(frame);
                frame = null;

                // 색상 및 이미지 변경
                ground.color = ground.successColor;
                clouds.forEach(c => c.img = cloudSuc);
                box.color = box.successColor;
                obstacles.forEach(obstacle => obstacle.color = obstacle.successColor);

                // 성공 퍼포먼스 실행
                successPerformance();
                return;
            } else {
                // 오른쪽 이동
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                ground.draw();
                for (let cloud of clouds) {
                    cloud.draw();
                }
                box.x += 3;
                box.draw();
                for (let obstacle of obstacles) {
                    obstacle.draw();
                }
                frame = requestAnimationFrame(move);
            }
        }

        // Jump Animation
        function jump() {
            if (!jumping) {
                jumping = true;
                let jumpHeight = 200; // 점프 높이
                let speed = 13; // 점프 속도
                let gravity = 5; // 중력
                let initialY = box.y; // 초기 Y값 저장

                function jumpActive() {
                    // box가 점프 높이보다 낮고, 속도가 0보다 클 때
                    if (box.y > initialY - jumpHeight && speed > 0) {
                        // Y값을 속도만큼 줄이기: 위로 이동
                        box.y -= speed;
                    } else {
                        // 속도 < 0: 아래 이동
                        speed = -gravity;
                        // box가 초기값보다 위 = 점프했을 때
                        if (box.y < initialY) {
                            box.y -= speed; // 아래로 내리기
                        } else {
                            // 초기값으로 돌아오면 점프 종료
                            box.y = initialY;
                            jumping = false;
                            return;
                        }
                    }
                    requestAnimationFrame(jumpActive);
                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                    ground.draw();
                    for (let cloud of clouds) {
                        cloud.draw();
                    }
                    box.draw();
                    for (let obstacle of obstacles) {
                        obstacle.draw();
                    }
                }
                jumpActive();
            }
        }

        // Keybord Event
        document.addEventListener('keydown', function (e) {
            if (e.code === 'Space') {
                jump();
            }
        });

        const start = document.querySelector(".start");
        const reset = document.querySelector(".reset");

        // START
        start.addEventListener('click', () => {
            if (!frame) {
                move();
            }
        });

        // RESET
        reset.addEventListener('click', () => {
            // 상태 및 캔버스 초기화
            cancelAnimationFrame(frame);
            frame = null;
            jumping = false;
            canvas.classList.remove('success');

            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // ground 초기화
            ground.color = '#b5b5b5';

            // 구름 이미지 초기화
            clouds.forEach(c => c.img = cloud);

            // box 초기화
            box.reset(); 
            box.angle = 0;
            box.color = '#b5b5b5';

            // 장애물 색상 초기화
            obstacles.forEach(obs => {
                obs.color = '#b5b5b5';
            });

            // Re-draw
            ground.draw();
            clouds.forEach(c => c.draw());
            box.draw();
            obstacles.forEach(obs => {
                obs.draw();
            });
            
            console.log("Reset Complete");
        });

        // 첫 화면
        function init() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ground.draw();
            clouds.forEach(c => c.draw());
            box.draw();
            obstacles.forEach(obstacle => obstacle.draw());
        }

        init(); // 페이지 로드 시 즉시 실행

        // 모든 필수 이미지가 로드되었는지 확인하는 로직
        Promise.all([
            new Promise(resolve => {
                if (cloud.complete) resolve(); // 이미 캐시되어 있다면 즉시 완료
                else cloud.onload = resolve;   // 아니면 로드 완료 시 완료
            }),
            new Promise(resolve => {
                if (cloudSuc.complete) resolve();
                else cloudSuc.onload = resolve;
            })
        ]).then(() => {
            // 모든 이미지(기본 구름, 성공 구름)가 준비되면 첫 화면 그리기
            console.log("Road Img Complete");
            init();
        });