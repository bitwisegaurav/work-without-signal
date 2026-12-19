import { View } from 'react-native';

import { card, states } from '../styles';

/** Placeholder cards shown while the first page loads. */
export function VisitSkeleton() {
  return (
    <View accessibilityLabel="Loading visits" accessibilityLiveRegion="polite" style={states.skeletons}>
      {[0, 1, 2].map((i) => (
        <View key={i} style={card.root}>
          <View style={card.top}>
            <View style={[card.avatar, { backgroundColor: states.bone.backgroundColor }]} />
            <View style={card.main}>
              <View style={[states.bone, { width: '60%', height: 16 }]} />
              <View style={[states.bone, { width: '40%', height: 12 }]} />
            </View>
            <View style={[states.bone, { width: 72, height: 28, borderRadius: 14 }]} />
          </View>
        </View>
      ))}
    </View>
  );
}
