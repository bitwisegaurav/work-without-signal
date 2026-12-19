// Today screen design. Grouped by the part of the screen each style belongs to.
import { StyleSheet } from 'react-native';

import { colors, font, radius, shadow, shadowRaised, space, touch } from '@/theme';

export const screen = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  list: { paddingHorizontal: space.lg, paddingBottom: space.lg, gap: space.md, flexGrow: 1 },
  banners: { gap: space.md, marginBottom: space.xs },
  bottomBar: {
    paddingHorizontal: space.lg,
    paddingTop: space.md,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.hairline,
  },
});

// The teal header, pinned above the list and extending behind the status bar.
export const header = StyleSheet.create({
  bar: {
    backgroundColor: colors.brand,
    paddingHorizontal: space.lg,
    paddingBottom: space.lg,
    gap: space.xs,
    borderBottomLeftRadius: radius.lg + 4,
    borderBottomRightRadius: radius.lg + 4,
    ...shadowRaised,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginBottom: space.xs },
  logo: { width: 30, height: 30, borderRadius: 9, backgroundColor: colors.onBrand, alignItems: 'center', justifyContent: 'center' },
  brand: { flex: 1, fontSize: font.label, fontWeight: '700', color: colors.onBrand },
  netPill: { flexDirection: 'row', alignItems: 'center', gap: space.xs, paddingHorizontal: space.md, paddingVertical: 6, borderRadius: radius.pill },
  netText: { fontSize: font.small, fontWeight: '700' },
  date: { fontSize: font.label, color: colors.brandSoft, fontWeight: '600' },
  title: { fontSize: font.heading, lineHeight: 34, fontWeight: '800', color: colors.onBrand },
  summary: { flexDirection: 'row', alignItems: 'center', gap: space.xs, alignSelf: 'flex-start', marginTop: space.xs, paddingHorizontal: space.md, paddingVertical: 6, borderRadius: radius.pill },
  summaryText: { fontSize: font.label, fontWeight: '700' },
  // selection mode replaces the brand row
  selectRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 96, paddingTop: space.sm },
  iconBtn: { width: touch.min, height: touch.min, borderRadius: touch.min / 2, backgroundColor: 'rgba(255, 255, 255, 0.2)', alignItems: 'center', justifyContent: 'center' },
  selectTitle: { flex: 1, fontSize: font.heading, fontWeight: '800', color: colors.onBrand },
  selectAll: { minHeight: touch.min, paddingHorizontal: space.md, justifyContent: 'center' },
  selectAllText: { fontSize: font.body, fontWeight: '800', color: colors.onBrand, textDecorationLine: 'underline' },
});

export const filters = StyleSheet.create({
  scroll: { flexGrow: 0, flexShrink: 0 }, // don't let the list squash the chip row
  row: { paddingHorizontal: space.lg, paddingVertical: space.md, gap: space.sm },
  chip: { flexDirection: 'row', alignItems: 'center', gap: space.xs, minHeight: 44, paddingHorizontal: space.md, borderRadius: radius.pill, backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.line },
  chipOn: { backgroundColor: colors.brandSoft, borderColor: colors.brand },
  chipText: { fontSize: font.label, fontWeight: '600', color: colors.ink },
  chipTextOn: { fontWeight: '800', color: colors.brandDark },
});

export const card = StyleSheet.create({
  root: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 2, borderColor: 'transparent', paddingHorizontal: space.lg, paddingVertical: space.md, gap: space.sm, ...shadow },
  selected: { borderColor: colors.brand, backgroundColor: colors.brandSoft },
  top: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: touch.min },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.brandSoft, alignItems: 'center', justifyContent: 'center' },
  main: { flex: 1, gap: 6 },
  shop: { fontSize: font.body + 1, lineHeight: 24, fontWeight: '700', color: colors.ink },
  meta: { fontSize: font.small, color: colors.inkSoft, fontWeight: '500', fontVariant: ['tabular-nums'] },
  toggle: { flexDirection: 'row', alignItems: 'center', gap: space.xs, minHeight: 44, borderTopWidth: 1, borderTopColor: colors.hairline },
  toggleText: { fontSize: font.label, fontWeight: '700', color: colors.brand },
  details: { gap: space.md, paddingBottom: space.xs },
  note: { fontSize: font.body, color: colors.ink, lineHeight: 24 },
  photo: { width: '100%', height: 220, borderRadius: radius.md, backgroundColor: colors.hairline },
});

// Loading skeleton, empty states, and the list footer.
export const states = StyleSheet.create({
  skeletons: { gap: space.md },
  bone: { backgroundColor: colors.hairline, borderRadius: 6 },
  empty: { alignItems: 'center', gap: space.md, padding: space.xl },
  emptyIcon: { width: 84, height: 84, borderRadius: 42, backgroundColor: colors.brandSoft, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontSize: font.title, fontWeight: '800', color: colors.ink, textAlign: 'center' },
  emptyText: { fontSize: font.body, color: colors.inkSoft, textAlign: 'center', lineHeight: 25 },
  footer: { gap: space.md },
  more: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm, paddingVertical: space.md },
  moreText: { fontSize: font.label, fontWeight: '600', color: colors.inkSoft },
  end: { textAlign: 'center', fontSize: font.label, color: colors.inkSoft, paddingVertical: space.sm },
});

export const demo = StyleSheet.create({
  box: { marginTop: space.sm, backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, borderStyle: 'dashed', padding: space.md, gap: space.xs },
  tag: { fontSize: font.small, fontWeight: '700', color: colors.inkSoft },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: touch.min },
  text: { fontSize: font.label, color: colors.ink, flex: 1, fontWeight: '600' },
});
