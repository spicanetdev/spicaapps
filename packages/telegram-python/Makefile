.PHONY: test lint build

PYTHON ?= python3

test:
	PYTHONPATH=src $(PYTHON) -m unittest discover -s tests -t . -v

lint:
	$(PYTHON) -m ruff check src tests

build:
	$(PYTHON) -m pip wheel . --no-deps --wheel-dir wheelhouse
