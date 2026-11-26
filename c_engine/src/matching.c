/*
 * matching.c – matching algorithm for lost and found items
 */
#include "structures.h"
#include <string.h>
#include <stdio.h>
#include <stdlib.h>
#include <ctype.h>
#include <limits.h>
#include <math.h>

/* Default weight configuration – can be overridden by a JSON config in a real app */
typedef struct {
    int name;      // 30 points
    int category;  // 20 points
    int colour;    // 20 points
    int location;  // 20 points
    int date;      // 10 points
} MatchWeights;

static const MatchWeights default_weights = {30, 20, 20, 20, 10};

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

static char folded_char(unsigned char c) {
    return (char)tolower(c);
}

static bool ci_equal(const char *a, const char *b) {
    if (!a || !b) return false;
    while (*a && *b) {
        if (folded_char((unsigned char)*a++) != folded_char((unsigned char)*b++)) return false;
    }
    return *a == '\0' && *b == '\0';
}

/* Fixed-size Levenshtein matrix keeps this portable under strict C11. */
static int levenshtein(const char *s, const char *t) {
    if (!s || !t) return INT_MAX;
    size_t ls = 0, lt = 0;
    while (ls < MAX_STR && s[ls]) ++ls;
    while (lt < MAX_STR && t[lt]) ++lt;
    int d[MAX_STR + 1][MAX_STR + 1];
    for (size_t i = 0; i <= ls; ++i) d[i][0] = (int)i;
    for (size_t j = 0; j <= lt; ++j) d[0][j] = (int)j;
    for (size_t i = 1; i <= ls; ++i) {
        for (size_t j = 1; j <= lt; ++j) {
            int cost = (folded_char((unsigned char)s[i-1]) == folded_char((unsigned char)t[j-1])) ? 0 : 1;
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
    if (lost <= 0 || found <= 0) return 0;
    double diff = difftime(lost, found) / (60 * 60 * 24);
    if (!isfinite(diff)) return 0;
    double absolute_diff = diff < 0 ? -diff : diff;
    if (absolute_diff > 7.0) return 0;
    int days = absolute_diff <= 3.0 ? 3 : 7;
    if (days <= 3) return weight;          // full points
    if (days <= 7) return weight / 2;      // half points
    return 0;                               // no points
}

MatchResult match_items(const LostItem *lost, const FoundItem *found, const void *weights_opt) {
    MatchResult res = { .lost = lost, .found = found, .score = 0 };
    memset(res.explanation, 0, sizeof(res.explanation));
    if (!lost || !found) {
        snprintf(res.explanation, sizeof(res.explanation), "Invalid input");
        return res;
    }
    const MatchWeights *w = weights_opt ? (const MatchWeights *)weights_opt : &default_weights;
    if (!w || w->name < 0 || w->category < 0 || w->colour < 0 || w->location < 0 || w->date < 0) {
        snprintf(res.explanation, sizeof(res.explanation), "Invalid weights");
        return res;
    }

    /* Name similarity: exact, one-way substring, or bounded edit distance. */
    int name_points = 0;
    const char *name_label = "Mismatch";
    if (!lost->name[0] || !found->name[0]) {
        name_points = 0;
    } else if (ci_equal(lost->name, found->name)) {
        name_points = w->name;
        name_label = "Exact";
    } else if (ci_contains(lost->name, found->name) || ci_contains(found->name, lost->name)) {
        name_points = (w->name * 7) / 10;
        name_label = "Partial";
    } else {
        int distance = levenshtein(lost->name, found->name);
        size_t ln = 0, fn = 0;
        while (ln < MAX_STR && lost->name[ln]) ++ln;
        while (fn < MAX_STR && found->name[fn]) ++fn;
        size_t longest = ln > fn ? ln : fn;
        if (distance < 3 && longest >= 5) {
            name_points = (w->name * 5) / 10;
            name_label = "Spelling";
        }
    }
    res.score += name_points;

    /* exact matches for the other fields */
    bool category_match = lost->category[0] && ci_equal(lost->category, found->category);
    bool colour_match = lost->colour[0] && ci_equal(lost->colour, found->colour);
    bool location_match = lost->location[0] && ci_equal(lost->location, found->location);
    if (category_match) res.score += w->category;
    if (colour_match) res.score += w->colour;
    if (location_match) res.score += w->location;
    res.score += date_points(lost->date, found->date, w->date);

    int date_score = date_points(lost->date, found->date, w->date);
    snprintf(res.explanation, sizeof(res.explanation),
        "Name:%s(+%d); Category:%s(+%d); Colour:%s(+%d); Location:%s(+%d); Date:%s(+%d)",
        name_label, name_points,
        category_match ? "Match" : "Mismatch", category_match ? w->category : 0,
        colour_match ? "Match" : "Mismatch", colour_match ? w->colour : 0,
        location_match ? "Match" : "Mismatch", location_match ? w->location : 0,
        date_score > 0 ? "Close" : "Mismatch", date_score);
    if (res.score < 0) res.score = 0;
    if (res.score > 100) res.score = 100;
    return res;
}
