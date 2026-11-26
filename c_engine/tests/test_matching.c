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
    FoundItem found = {0};
    snprintf(lost.name, sizeof(lost.name), "Calculator");
    snprintf(lost.category, sizeof(lost.category), "Electronics");
    snprintf(lost.colour, sizeof(lost.colour), "Silver");
    snprintf(lost.location, sizeof(lost.location), "Library");
    lost.date = 1700000000;
    snprintf(found.name, sizeof(found.name), "Calculator");
    snprintf(found.category, sizeof(found.category), "electronics");
    snprintf(found.colour, sizeof(found.colour), "silver");
    snprintf(found.location, sizeof(found.location), "library");
    found.date = 1700000500;

    MatchResult exact = match_items(&lost, &found, NULL);
    assert(exact.score == 100);
    assert(strstr(exact.explanation, "Name:Exact") != NULL);

    snprintf(found.name, sizeof(found.name), "Calc");
    MatchResult partial = match_items(&lost, &found, NULL);
    assert(partial.score >= 70);
    assert(strstr(partial.explanation, "Name:Partial") != NULL);

    snprintf(found.name, sizeof(found.name), "Calculatar");
    MatchResult spelling = match_items(&lost, &found, NULL);
    assert(spelling.score >= 70);
    assert(strstr(spelling.explanation, "Name:Spelling") != NULL);

    snprintf(found.name, sizeof(found.name), "Umbrella");
    snprintf(found.category, sizeof(found.category), "Personal");
    snprintf(found.colour, sizeof(found.colour), "Red");
    snprintf(found.location, sizeof(found.location), "Gym");
    found.date = 1701000000;
    MatchResult mismatch = match_items(&lost, &found, NULL);
    assert(mismatch.score == 0);
    assert(strstr(mismatch.explanation, "Name:Mismatch") != NULL);

    MatchResult invalid = match_items(NULL, &found, NULL);
    assert(invalid.score == 0);
    assert(strcmp(invalid.explanation, "Invalid input") == 0);

    LostItem invalid_date_lost = lost;
    FoundItem invalid_date_found = found;
    invalid_date_lost.date = 0;
    invalid_date_found.date = 0;
    MatchResult invalid_dates = match_items(&invalid_date_lost, &invalid_date_found, NULL);
    assert(strstr(invalid_dates.explanation, "Date:Mismatch") != NULL);

    CreditEvent event;
    assert(create_credit_event(&event, "student-1", REWARD_FOUND_REPORT, "claim-1"));
    assert(event.points == 5);
    char long_id[256];
    memset(long_id, 'x', sizeof(long_id));
    long_id[255] = '\0';
    assert(!create_credit_event(&event, long_id, REWARD_FOUND_REPORT, "claim-1"));
    assert(calculate_balance(NULL, 0, "student-1") == 0);

    printf("All matching and credit tests passed\n");
    return 0;
}
