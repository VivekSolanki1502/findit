// main.c – tiny demo that runs a single match and prints JSON result
#include <stdio.h>
#include <time.h>
#include <string.h>
#include "structures.h"

extern MatchResult match_items(const LostItem *lost, const FoundItem *found, const void *weights_opt);

int main(void) {
    LostItem lost = {0};
    strcpy(lost.name, "Calculator");
    strcpy(lost.category, "Electronics");
    strcpy(lost.colour, "Silver");
    strcpy(lost.brand, "Texas Instruments");
    strcpy(lost.location, "Library");
    strcpy(lost.description, "Scientific calculator left on a table");
    lost.date = 1700000000;
    strcpy(lost.report_id, "L123");
    FoundItem found = {0};
    strcpy(found.name, "Calc");
    strcpy(found.category, "Electronics");
    strcpy(found.colour, "Silver");
    strcpy(found.location, "Library");
    strcpy(found.description, "Found near the entrance");
    found.date = 1700000500;
    strcpy(found.report_id, "F456");

    MatchResult res = match_items(&lost, &found, NULL);
    printf("{\"score\":%d, \"explanation\":\"%s\"}\n", res.score, res.explanation);
    return 0;
}
