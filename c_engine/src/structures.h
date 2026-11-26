/*
 * structures.h – shared data structures for FINDIT 2.0 core engine
 */
#ifndef STRUCTURES_H
#define STRUCTURES_H

#include <stdbool.h>
#include <stddef.h>
#include <time.h>

/* Simple string wrapper – fixed‑size buffers to avoid dynamic allocation in the demo */
#define MAX_STR 128

typedef struct {
    char name[MAX_STR];
    char category[MAX_STR];
    char colour[MAX_STR];
    char brand[MAX_STR];      /* optional */
    char location[MAX_STR];
    char description[MAX_STR];
    time_t date;              /* Unix timestamp */
    char photo_url[MAX_STR];  /* optional */
    char report_id[MAX_STR];  /* UUID or generated ID */
} LostItem;

typedef struct {
    char name[MAX_STR];
    char category[MAX_STR];
    char colour[MAX_STR];
    char location[MAX_STR];
    char description[MAX_STR];
    time_t date;              /* date found */
    char photo_url[MAX_STR];
    char report_id[MAX_STR];
} FoundItem;

/* Result of a matching operation */
typedef struct {
    const LostItem *lost;
    const FoundItem *found;
    int score;                /* 0‑100 */
    char explanation[256];    /* human‑readable */
} MatchResult;

/* Simple credit event – points awarded for a verified action */
typedef enum {
    REWARD_RETURN_REGULAR,
    REWARD_RETURN_ID,
    REWARD_HELP_VERIFY,
    REWARD_FOUND_REPORT
} CreditAction;

typedef struct {
    char profile_id[64];      /* Supabase auth UID */
    CreditAction action;
    int points;
    char reference_id[64];    /* e.g., match_id or claim_id */
    bool approved;            /* after admin review */
    time_t created_at;
} CreditEvent;

bool create_credit_event(CreditEvent *event, const char *profile_id, CreditAction action, const char *reference_id);
int calculate_balance(const CreditEvent *events, size_t count, const char *profile_id);

#endif /* STRUCTURES_H */
