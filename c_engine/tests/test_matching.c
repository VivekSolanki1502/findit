/*
 * test_matching.c – simple unit test for the matching algorithm
 */
#include <assert.h>
#include <stdio.h>
#include <string.h>
#include "structures.h"

extern MatchResult match_items(const LostItem *lost, const FoundItem *found, const void *weights_opt);

int main(void) {
    LostItem lost = {0};
    strcpy(lost.name, "Calculator");
    strcpy(lost.category, "Electronics");
    strcpy(lost.colour, "Silver");
    strcpy(lost.brand, "TI");
    strcpy(lost.location, "Library");
    strcpy(lost.description, "Left on a table");
    lost.date = 1700000000;
    strcpy(lost.report_id, "L001");
    FoundItem found = {0};
    strcpy(found.name, "Calc");
    strcpy(found.category, "Electronics");
    strcpy(found.colour, "Silver");
    strcpy(found.location, "Library");
    strcpy(found.description, "Found near the entrance");
    found.date = 1700000500;
    strcpy(found.report_id, "F001");
    MatchResult res = match_items(&lost, &found, NULL);
    printf("Score: %d\n", res.score);
    /* Expect at least name, category, colour, location points (30+20+20+20 = 90) */
    assert(res.score >= 80);
    return 0;
}
