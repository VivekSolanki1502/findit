# Makefile for FINDIT 2.0 C engine

CC := gcc
CFLAGS := -Wall -Wextra -Wpedantic -O2 -std=c11 -Isrc

ifeq ($(OS),Windows_NT)
RM := del /F /Q
TEST_RUNNER := test_runner.exe
else
RM := rm -f
TEST_RUNNER := ./test_runner
endif

SRC := src/main.c src/matching.c src/credits.c
OBJ := $(SRC:.c=.o)

# Build native binary
default: findit_engine

findit_engine: $(OBJ)
	$(CC) $(CFLAGS) -o $@ $^

# Build WebAssembly with emscripten (if available)
WASM_SRC := src/matching.c src/matching_api.c
WASM_OUT_DIR := ../frontend/public

wasm:
	@mkdir -p "$(WASM_OUT_DIR)"
	emcc -O2 -std=c11 -Isrc -s WASM=1 -s MODULARIZE=1 -s 'EXPORT_NAME="createFinditEngine"' \
		-s 'EXPORTED_FUNCTIONS=["_match_items_simple","_malloc","_free"]' \
		-s 'EXPORTED_RUNTIME_METHODS=["cwrap","UTF8ToString","stringToUTF8","lengthBytesUTF8"]' \
		-s ALLOW_MEMORY_GROWTH=1 \
		$(WASM_SRC) -o "$(WASM_OUT_DIR)/findit_engine.js"

# Unit tests
TEST_SRC := tests/test_matching.c
TEST_OBJ := $(TEST_SRC:.c=.o)

test: findit_engine $(TEST_OBJ)
	$(CC) $(CFLAGS) -o test_runner tests/test_matching.c src/matching.c src/credits.c
	$(TEST_RUNNER)

clean:
ifeq ($(OS),Windows_NT)
	-del /F /Q src\*.o tests\*.o findit_engine.exe test_runner.exe findit_engine.wasm 2>NUL
	-del /F /Q "..\frontend\public\findit_engine.js" "..\frontend\public\findit_engine.wasm" 2>NUL
else
	$(RM) $(OBJ) $(TEST_OBJ) findit_engine test_runner findit_engine.wasm
	$(RM) "$(WASM_OUT_DIR)/findit_engine.js" "$(WASM_OUT_DIR)/findit_engine.wasm"
endif
