.DEFAULT_GOAL := help

.PHONY: help install up start test test-headed test-ui test-file test-file-headed homework

help:
	@echo Available targets:
	@echo   make install                 Install dependencies
	@echo   make up                      Start the backend API and frontend together
	@echo   make start                   Alias for make up
	@echo   make test                    Run all Playwright tests
	@echo   make test-headed             Run all Playwright tests in headed mode
	@echo   make test-ui                 Launch Playwright UI mode
	@echo   make test-file SPEC=...      Run one Playwright spec file
	@echo   make test-file-headed SPEC=... Run one Playwright spec file in headed mode
	@echo   make homework                Run the homework spec in headed mode

install:
	npm install

up:
	npm start

start: up

test:
	npm run test:e2e

test-headed:
	npm run test:e2e -- --headed

test-ui:
	npm run test:e2e:ui

ifdef SPEC
test-file:
	npm run test:e2e -- $(SPEC)

test-file-headed:
	npm run test:e2e -- $(SPEC) --headed
else
test-file:
	@echo Usage: make test-file SPEC=tests/homework.spec.ts
	@exit 1

test-file-headed:
	@echo Usage: make test-file-headed SPEC=tests/homework.spec.ts
	@exit 1
endif

homework:
	npm run test:e2e -- tests/homework.spec.ts --headed