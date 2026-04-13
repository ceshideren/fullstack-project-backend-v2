.PHONY: build test lint dev start

build:
	npm run build

test:
	npm run test

lint:
	npm run lint

dev:
	npm run dev

start:
	npm start

docker-build:
	docker build -t backend-v2:latest -f Dockerfile-v2 .

docker-run:
	docker run -p 3000:3000 backend-v2:latest