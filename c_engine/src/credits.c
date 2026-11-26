/*
 * credits.c – credit calculation and validation
 */
#include "structures.h"
#include <stdio.h>
#include <string.h>
#include <time.h>

static int points_for_action(CreditAction action) {
    switch (action) {
        case REWARD_RETURN_REGULAR: return 20;
        case REWARD_RETURN_ID:      return 30;
        case REWARD_HELP_VERIFY:    return 10;
        case REWARD_FOUND_REPORT:   return 5;
        default: return 0;
    }
}

bool create_credit_event(CreditEvent *event, const char *profile_id, CreditAction action, const char *reference_id) {
    if (!event || !profile_id || !reference_id) return false;
    if (profile_id[0] == '\0' || reference_id[0] == '\0') return false;
    if (strlen(profile_id) >= sizeof(event->profile_id)) return false;
    if (strlen(reference_id) >= sizeof(event->reference_id)) return false;
    memset(event, 0, sizeof(*event));
    snprintf(event->profile_id, sizeof(event->profile_id), "%s", profile_id);
    event->action = action;
    event->points = points_for_action(action);
    snprintf(event->reference_id, sizeof(event->reference_id), "%s", reference_id);
    event->approved = false; /* requires admin */
    event->created_at = time(NULL);
    return true;
}

/* Simple ledger calculation – sum of approved events */
int calculate_balance(const CreditEvent *events, size_t count, const char *profile_id) {
    if (!events || !profile_id) return 0;
    int total = 0;
    for (size_t i = 0; i < count; ++i) {
        if (strcmp(events[i].profile_id, profile_id) == 0 && events[i].approved) {
            total += events[i].points;
        }
    }
    return total;
}
