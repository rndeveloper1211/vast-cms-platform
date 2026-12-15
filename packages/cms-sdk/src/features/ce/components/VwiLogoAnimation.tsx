import React, {useEffect, useRef} from 'react';
import {Animated, Easing, Modal, StyleSheet, View} from 'react-native';
import Svg, {Path} from 'react-native-svg';

type Props = {
  /** Modal show/hide karne ke liye (default true) */
  visible?: boolean;
  inline?: boolean;
  /** Badge diameter in px (default 88) */
  size?: number;
  red?: string;
  navy?: string;
  /** Animation speed multiplier: 1 = normal, 2 = twice as fast, 0.5 = half speed */
  speed?: number;
  /**
- true  = repeat forever (default)
- false = play once and stay on the final logo
- number = total number of plays (e.g. 3)
   */
  repeat?: boolean | number;
  /** Pause in ms between repeats, before the fade out (default 1800) */
  repeatDelay?: number;
  /** Called after the last play has finished (not called when repeating forever) */
  onFinish?: () => void;
};

// Traced from the original VWI logo (viewBox 0 0 800 800)
const NAVY_PATH =
  'M373.0 794.4C223.2 783.5 95.0 691.5 36.0 552.5C28.6 535.1 17.0 498.7 17.0 492.9L17.0 490.6L19.8 493.2C39.2 511.3 80.8 507.7 126.7 484.0C149.3 472.3 173.6 455.1 202.8 430.1L218.0 417.0L223.3 421.1C241.1 435.3 263.2 436.8 292.2 425.7L298.8 423.2L300.9 425.4C302.9 427.5 303.0 428.1 301.9 435.6C299.0 456.6 307.2 476.4 322.6 485.6C350.5 502.0 387.3 499.1 422.8 477.8C426.2 475.7 429.6 474.0 430.3 474.0C432.3 474.0 435.4 477.9 438.0 483.5C448.5 506.2 470.5 519.5 503.7 523.1C541.0 527.1 584.2 514.5 628.0 486.7C639.0 479.8 637.1 480.0 648.2 483.9C687.0 497.4 730.9 493.1 778.2 471.2C782.9 469.0 787.0 467.4 787.3 467.6C787.9 468.2 785.4 480.9 781.5 496.6C744.0 647.6 618.8 763.8 466.0 789.4C440.5 793.7 396.2 796.1 373.0 794.4Z';
const WHITE_PATH =
  'M507.5 527.3C471.8 524.5 448.5 510.8 434.9 484.7L430.9 477.0L426.7 479.6C399.2 496.7 369.4 503.4 345.0 498.1C311.4 490.7 294.0 466.6 298.3 433.1C299.1 427.2 299.0 426.8 297.3 427.5C266.4 440.8 243.0 439.9 222.9 424.7C217.8 420.9 217.8 420.9 215.6 422.8C161.3 471.2 123.9 494.3 83.0 504.7C56.0 511.6 33.5 509.1 20.6 497.7C17.3 494.8 16.7 493.5 14.5 483.5C8.8 457.8 6.4 434.5 8.5 425.5C13.7 402.8 26.7 373.3 45.2 342.3C56.5 323.1 77.7 289.5 79.2 288.2C81.0 286.8 103.0 281.7 129.5 276.6C152.2 272.2 197.4 266.1 198.6 267.3C198.9 267.6 190.3 279.9 179.3 294.7C131.7 358.8 116.4 384.5 105.0 419.5C96.6 445.0 111.1 461.6 135.6 454.5C151.2 450.0 182.5 427.8 202.4 407.1L206.3 403.1L204.7 395.5C197.0 360.6 213.3 322.7 246.7 297.6C265.4 283.5 280.7 277.6 298.5 277.6C321.5 277.5 328.6 285.7 321.6 304.3C314.6 323.0 298.8 341.9 258.6 380.0L234.8 402.5L239.9 407.2C253.8 419.9 269.3 419.4 297.5 405.4L310.5 398.9L315.5 390.4C325.3 373.4 343.8 352.9 378.3 320.6C390.2 309.5 391.2 308.8 394.2 309.4C396.0 309.7 402.9 310.7 409.5 311.5C439.4 315.4 452.7 317.0 456.2 317.0C458.9 317.0 460.0 317.4 460.0 318.5C460.0 319.3 445.9 334.3 428.7 351.7C383.4 397.8 369.1 416.1 363.3 435.1C355.3 461.7 377.6 478.8 405.4 467.5C416.5 462.9 429.7 453.8 430.5 450.0C434.7 430.7 448.9 409.4 476.5 381.0C485.3 371.9 497.6 359.0 503.8 352.4L515.1 340.2L527.3 340.1C546.8 339.8 571.0 337.6 588.4 334.4C592.8 333.6 596.5 333.2 596.7 333.4C597.8 334.5 567.6 373.1 541.6 404.0C517.7 432.4 508.0 447.5 504.5 462.1C497.1 492.4 530.9 509.3 570.0 494.9C577.0 492.3 592.0 484.3 603.0 477.2C616.3 468.7 615.7 470.1 609.5 461.0C588.3 429.9 603.9 390.2 653.5 348.3C687.3 319.8 727.0 304.5 738.3 315.8L741.5 319.0L741.4 331.8C741.3 347.7 738.9 356.3 729.0 376.5C715.7 403.7 693.5 432.4 667.0 456.7C661.8 461.5 657.5 465.9 657.5 466.4C657.5 467.7 668.3 471.4 677.9 473.4C708.7 479.6 742.9 469.4 783.7 441.9C792.2 436.1 792.2 436.1 791.6 440.2C791.3 442.0 790.3 448.9 789.5 455.5C787.4 471.1 787.8 470.2 781.7 473.2C760.4 484.0 731.7 492.6 708.4 495.1C689.2 497.2 662.1 493.6 644.2 486.6L638.1 484.2L630.8 488.9C587.8 516.8 544.3 530.3 507.5 527.3Z';

export function VwiLogoAnimation({
  visible = true,
  inline = false,
  size = 100,
  red = '#ed1748',
  navy = '#002d3a',
  speed = 1,
  repeat = true,
  repeatDelay = 1800,
  onFinish,
}: Props) {
  const pop = useRef(new Animated.Value(0)).current;
  const rise = useRef(new Animated.Value(0)).current;
  const wipe = useRef(new Animated.Value(0)).current;
  const out = useRef(new Animated.Value(0)).current;
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  useEffect(() => {
    if (!visible) return; // Modal band ho to animation na chalayein

    const k = Math.max(speed, 0.1);
    const infinite = repeat === true;
    const total = infinite ? Infinity : repeat === false ? 1 : Math.max(1, Math.floor(repeat));
    let current: Animated.CompositeAnimation | null = null;
    let stopped = false;

    const run = (i: number) => {
      pop.setValue(0);
      rise.setValue(0);
      wipe.setValue(0);
      out.setValue(0);

      const isLast = i >= total - 1;
      const steps: Animated.CompositeAnimation[] = [
        Animated.parallel([
          Animated.timing(pop, {
            toValue: 1,
            duration: 800 / k,
            easing: Easing.bezier(0.2, 1.3, 0.35, 1),
            useNativeDriver: true,
          }),
          Animated.timing(rise, {
            toValue: 1,
            duration: 1100 / k,
            delay: 400 / k,
            easing: Easing.bezier(0.3, 0.9, 0.3, 1),
            useNativeDriver: true,
          }),
          Animated.timing(wipe, {
            toValue: 1,
            duration: 1900 / k,
            delay: 1200 / k,
            easing: Easing.bezier(0.5, 0.05, 0.3, 1),
            useNativeDriver: true,
          }),
        ]),
      ];
      if (!isLast) {
        steps.push(
          Animated.delay(repeatDelay / k),
          Animated.timing(out, {toValue: 1, duration: 350 / k, useNativeDriver: true}),
        );
      }

      current = Animated.sequence(steps);
      current.start(({finished}) => {
        if (!finished || stopped) {
          return;
        }
        if (isLast) {
          onFinishRef.current?.();
        } else {
          run(i + 1);
        }
      });
    };

    run(0);
    return () => {
      stopped = true;
      current?.stop();
    };
  }, [visible, speed, repeat, repeatDelay, pop, rise, wipe, out]);

  const scale = pop.interpolate({inputRange: [0, 1], outputRange: [0.3, 1]});
  const fadeIn = pop.interpolate({inputRange: [0, 0.67, 1], outputRange: [0, 1, 1]});
  const fadeOut = out.interpolate({inputRange: [0, 1], outputRange: [1, 0]});
  const opacity = Animated.multiply(fadeIn, fadeOut);

  const lowY = rise.interpolate({inputRange: [0, 1], outputRange: [size * 0.62, 0]});
  const windowX = wipe.interpolate({inputRange: [0, 1], outputRange: [-size, 0]});
  const contentX = wipe.interpolate({inputRange: [0, 1], outputRange: [size, 0]});

  const inner = {
    position: 'absolute' as const,
    left: -size * 0.008,
    top: -size * 0.008,
    width: size * 1.016,
    height: size * 1.016,
  };
  const fill = {position: 'absolute' as const, left: 0, top: 0, width: size, height: size};

  const animation = (
    <View style={[styles.backdrop, inline && StyleSheet.absoluteFill]}>
      <View style={styles.card}>
        <Animated.View
          accessibilityRole="image"
          accessibilityLabel="VWI logo"
          style={[
            styles.badge,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: red,
              opacity,
              transform: [{scale}],
            },
          ]}>
          <Animated.View style={[fill, {transform: [{translateY: lowY}]}]}>
            <Svg viewBox="0 0 800 800" style={inner}>
              <Path d={NAVY_PATH} fill={navy} fillRule="evenodd" />
            </Svg>
          </Animated.View>

          <Animated.View style={[fill, styles.clip, {transform: [{translateX: windowX}]}]}>
            <Animated.View style={[fill, {transform: [{translateX: contentX}]}]}>
              <Svg viewBox="0 0 800 800" style={inner}>
                <Path d={WHITE_PATH} fill="#fff" fillRule="evenodd" />
              </Svg>
            </Animated.View>
          </Animated.View>
        </Animated.View>
      </View>
    </View>
  );

  if (inline) return visible ? animation : null;
  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent>
      {animation}
    </Modal>
  );
}

export const vwiLogoPaths = {lower: NAVY_PATH, lettering: WHITE_PATH};

export default VwiLogoAnimation;

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    backgroundColor: '#ffffff',
    padding: 26,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
  badge: {overflow: 'hidden'},
  clip: {overflow: 'hidden'},
});
