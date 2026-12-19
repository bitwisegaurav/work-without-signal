// Log a Visit screen design.
import { StyleSheet } from 'react-native';

import { colors, font, radius, shadow, shadowRaised, space, touch } from '@/theme';

export const screen = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  form: { padding: space.lg, gap: space.xl },
  bottom: { paddingHorizontal: space.lg, paddingTop: space.md, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.hairline, gap: space.sm },
});

export const header = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, paddingBottom: space.lg, backgroundColor: colors.brand, borderBottomLeftRadius: radius.lg + 4, borderBottomRightRadius: radius.lg + 4, ...shadowRaised },
  back: { width: touch.min, height: touch.min, borderRadius: touch.min / 2, backgroundColor: 'rgba(255, 255, 255, 0.2)', alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: font.heading, lineHeight: 34, fontWeight: '800', color: colors.onBrand },
});

export const field = StyleSheet.create({
  group: { gap: space.sm },
  label: { fontSize: font.label, fontWeight: '700', color: colors.ink },
  input: { minHeight: touch.min, borderWidth: 1.5, borderColor: colors.line, borderRadius: radius.md, backgroundColor: colors.surface, paddingHorizontal: space.lg, paddingVertical: space.md, fontSize: font.body, color: colors.ink },
  inputFocus: { borderColor: colors.brand, borderWidth: 2 },
  inputError: { borderColor: colors.danger, borderWidth: 2, backgroundColor: '#FFF6F5' },
  noteInput: { minHeight: 120 },
  counter: { fontSize: font.small, color: colors.inkSoft, alignSelf: 'flex-end' },
  counterOver: { color: colors.danger, fontWeight: '800' },
  errorRow: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  errorText: { fontSize: font.label, color: colors.danger, fontWeight: '600', flex: 1 },
});

export const outcome = StyleSheet.create({
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  choice: { flexGrow: 1, flexBasis: '45%', minHeight: 92, justifyContent: 'space-between', gap: space.sm, padding: space.md, borderWidth: 1.5, borderColor: colors.line, borderRadius: radius.lg, backgroundColor: colors.surface, ...shadow },
  choiceOn: { borderColor: colors.brand, borderWidth: 2, backgroundColor: colors.brandSoft },
  icon: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.brandSoft, alignItems: 'center', justifyContent: 'center' },
  iconOn: { backgroundColor: colors.brand },
  text: { fontSize: font.body, fontWeight: '700', color: colors.ink },
  textOn: { color: colors.brandDark },
});

export const photo = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: touch.min + 4, paddingHorizontal: space.md, borderWidth: 1.5, borderColor: colors.line, borderRadius: radius.md, backgroundColor: colors.surface },
  rowIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.brandSoft, alignItems: 'center', justifyContent: 'center' },
  rowText: { flex: 1, fontSize: font.body, fontWeight: '700', color: colors.ink },
  thumb: { width: '100%', height: 200, borderRadius: radius.lg, backgroundColor: colors.hairline },
  actions: { flexDirection: 'row', gap: space.md },
  action: { flex: 1 },
});

export const saved = StyleSheet.create({
  root: { alignItems: 'center', justifyContent: 'center', padding: space.xl, gap: space.lg },
  badge: { width: 112, height: 112, borderRadius: 56, backgroundColor: colors.okBg, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: font.heading, fontWeight: '800', color: colors.ink, textAlign: 'center' },
  help: { fontSize: font.body, color: colors.inkSoft, textAlign: 'center' },
  button: { alignSelf: 'stretch', marginTop: space.lg },
});
