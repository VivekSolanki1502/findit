/*
 * matching.c – matching algorithm for lost and found items
 */
#include "structures.h"
#include <string.h>
#include <stdio.h>
#include <stdlib.h>
#include <time.h>
#include <ctype.h>

/* Default weight configuration – can be overridden by a JSON config in a real app */
static const struct {
    int name;      // 30 points
    int category;  // 20 points
    int colour;    // 20 points
    int location;  // 20 points
    int date;      // 10 points
} default_weights = {30, 20, 20, 20, 10};

/* Portable case-insensitive substring search */
static bool ci_contains(const char *haystack, const char *needle) {
    if (!haystack || !needle) return false;
    size_t hlen = strlen(haystack);
    size_t nlen = strlen(needle);
    if (nlen == 0) return true;
    if (nlen > hlen) return false;
    for (size_t i = 0; i <= hlen - nlen; ++i) {
        size_t j;
        for (j = 0; j < nlen; ++j) {
            if (tolower((unsigned char)haystack[i + j]) != tolower((unsigned char)needle[j])) break;
        }
        if (j == nlen) return true;
    }
    return false;
}

/* Simple Levenshtein distance (bounded, small strings) */
static int levenshtein(const char *s, const char *t) {
    size_t ls = strlen(s);
    size_t lt = strlen(t);
    int d[ls + 1][lt + 1];
    for (size_t i = 0; i <= ls; ++i) d[i][0] = (int)i;
    for (size_t j = 0; j <= lt; ++j) d[0][j] = (int)j;
    for (size_t i = 1; i <= ls; ++i) {
        for (size_t j = 1; j <= lt; ++j) {
            int cost = (s[i-1] == t[j-1]) ? 0 : 1;
            int del = d[i-1][j] + 1;
            int ins = d[i][j-1] + 1;
            int sub = d[i-1][j-1] + cost;
            int m = del < ins ? del : ins;
            d[i][j] = m < sub ? m : sub;
        }
    }
    return d[ls][lt];
}

/* Date proximity – return points based on how close the dates are (in days) */
static int date_points(time_t lost, time_t found, int weight) {
    double diff = difftime(lost, found) / (60 * 60 * 24);
    int days = (int)(diff < 0 ? -diff : diff);
    if (days <= 3) return weight;          // full points
    if (days <= 7) return weight / 2;      // half points
    return 0;                               // no points
}

MatchResult match_items(const LostItem *lost, const FoundItem *found, const void *weights_opt) {
    const typeof(default_weights) *w = weights_opt ? (const typeof(default_weights)*)weights_opt : &default_weights;
    MatchResult res = { .lost = lost, .found = found, .score = 0 };
    /* name similarity */
    if (ci_contains(lost->name, found->name) || levenshtein(lost->name, found->name) < 3) {
        res.score += w->name;
    }
    /* exact matches for the other fields */
    if (strcmp(lost->category, found->category) == 0) res.score += w->category;
    if (strcmp(lost->colour,   found->colour)   == 0) res.score += w->colour;
    if (strcmp(lost->location, found->location) == 0) res.score += w->location;
    res.score += date_points(lost->date, found->date, w->date);

    /* Build a short explanation */
    snprintf(res.explanation, sizeof(res.explanation),
        "Name:%s Category:%s Colour:%s Location:%s Date:%s",
        (ci_contains(lost->name, found->name) ? "✓" : "✗"),
        (strcmp(lost->category, found->category) == 0 ? "✓" : "✗"),
        (strcmp(lost->colour,   found->colour)   == 0 ? "✓" : "✗"),
        (strcmp(lost->location, found->location) == 0 ? "✓" : "✗"),
        (date_points(lost->date, found->date, w->date) > 0 ? "✓" : "✗"));
    return res;
}
