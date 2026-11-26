/*
 * lost_items.c – handling of lost item records (in‑memory for demo)
 */
#include "structures.h"
#include <string.h>
#include <stdio.h>

bool validate_lost_item(const LostItem *item) {
    if (!item) return false;
    if (strlen(item->name) == 0) return false;
    if (strlen(item->category) == 0) return false;
    if (strlen(item->colour) == 0) return false;
    if (strlen(item->location) == 0) return false;
    if (item->date == 0) return false;
    return true;
}

void copy_lost_item(LostItem *dest, const LostItem *src) {
    if (!dest || !src) return;
    memcpy(dest, src, sizeof(LostItem));
}
