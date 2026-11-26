# Makefile for FINDIT 2.0 C engine

CC := gcc
CFLAGS := -Wall -Wextra -O2 -std=c11

SRC := src/main.c src/matching.c src/credits.c
OBJ := $(SRC:.c=.o)

# Build native binary
default: findit_engine

findit_engine: $(OBJ)
	$(CC) $(CFLAGS) -o $@ $^

# Build WebAssembly with emscripten (if available)
wasm: $(SRC)
	emcc -O2 -s WASM=1 -s MODULARIZE=1 -s 'EXPORT_NAME="FinditEngine"' -s EXPORTED_FUNCTIONS='["_match_items"]' $(CFLAGS) -o findit_engine.wasm $^

# Unit tests
TEST_SRC := tests/test_matching.c
TEST_OBJ := $(TEST_SRC:.c=.o)

test: findit_engine $(TEST_OBJ)
	$(CC) $(CFLAGS) -o test_runner tests/test_matching.c src/matching.c src/credits.c && ./test_runner

clean:
	rm -f $(OBJ) $(TEST_OBJ) findit_engine test_runner findit_engine.wasm
