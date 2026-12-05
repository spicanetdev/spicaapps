.PHONY: test test-packages

test:
	python3 scripts/check_packages.py

test-packages: test
	scripts/test-packages.sh
