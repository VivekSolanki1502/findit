/*
 * credits.c – credit calculation and validation
 */
#include "structures.h"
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
    strcpy(event->profile_id, profile_id);
    event->action = action;
    event->points = points_for_action(action);
    strcpy(event->reference_id, reference_id);
    event->approved = false; /* requires admin */
    event->created_at = time(NULL);
    return true;
}

/* Simple ledger calculation – sum of approved events */
int calculate_balance(const CreditEvent *events, size_t count, const char *profile_id) {
    int total = 0;
    for (size_t i = 0; i < count; ++i) {
        if (strcmp(events[i].profile_id, profile_id) == 0 && events[i].approved) {
            total += events[i].points;
        }
    }
    return total;
}
