#include "structures.h"
#include <stdio.h>
#include <string.h>
#include <time.h>

extern MatchResult match_items(const LostItem *lost, const FoundItem *found, const void *weights_opt);

int match_items_simple(
    const char *lost_name,
    const char *lost_category,
    const char *lost_colour,
    const char *lost_location,
    time_t lost_date,
    const char *found_name,
    const char *found_category,
    const char *found_colour,
    const char *found_location,
    time_t found_date,
    char *out_explanation,
    size_t out_size
) {
    if (!lost_name || !lost_category || !lost_colour || !lost_location ||
        !found_name || !found_category || !found_colour || !found_location ||
        !out_explanation || out_size == 0) {
        if (out_explanation && out_size > 0) {
            snprintf(out_explanation, out_size, "Invalid input");
        }
        return 0;
    }

    LostItem lost = {0};
    FoundItem found = {0};
    snprintf(lost.name, sizeof(lost.name), "%s", lost_name);
    snprintf(lost.category, sizeof(lost.category), "%s", lost_category);
    snprintf(lost.colour, sizeof(lost.colour), "%s", lost_colour);
    snprintf(lost.location, sizeof(lost.location), "%s", lost_location);
    lost.date = lost_date;
    snprintf(found.name, sizeof(found.name), "%s", found_name);
    snprintf(found.category, sizeof(found.category), "%s", found_category);
    snprintf(found.colour, sizeof(found.colour), "%s", found_colour);
    snprintf(found.location, sizeof(found.location), "%s", found_location);
    found.date = found_date;

    MatchResult result = match_items(&lost, &found, NULL);
    snprintf(out_explanation, out_size, "%s", result.explanation);
    return result.score;
}
