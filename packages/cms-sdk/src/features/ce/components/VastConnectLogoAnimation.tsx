import React, {useEffect, useRef} from 'react';
import {Animated, Easing, Modal, StyleSheet, View} from 'react-native';
import Svg, {Path} from 'react-native-svg';

type Props = {
  /** Modal show/hide karne ke liye (default true) */
  visible?: boolean;
  /** Badge diameter in px (default 100) */
  size?: number;
  red?: string;
  navy?: string;
  /** Animation speed multiplier: 1 = normal, 2 = twice as fast, 0.5 = half speed */
  speed?: number;
  /**
   * true  = repeat forever (default)
   * false = play once and stay on the final logo
   * number = total number of plays (e.g. 3)
   */
  repeat?: boolean | number;
  /** Pause in ms between repeats, before the fade out (default 1800) */
  repeatDelay?: number;
  /** Called after the last play has finished (not called when repeating forever) */
  onFinish?: () => void;
};

// Vast Connect logo (viewBox 0 0 800 800)
// NAVY_PATH: teal lower half, its wavy top edge follows the bottom of the lettering
const NAVY_PATH =
  'M0 800 L0 554.0 L4 554.0 L8 554.0 L12 554.0 L16 554.0 L20 554.0 L24 554.0 L28 554.0 L32 554.0 L36 554.0 L40 554.0 L44 554.0 L48 554.0 L52 554.0 L56 554.0 L60 554.0 L64 554.0 L68 554.0 L72 554.0 L76 554.0 L80 554.0 L84 554.0 L88 554.0 L92 554.0 L96 554.0 L100 554.0 L104 554.0 L108 554.0 L112 554.0 L116 554.0 L120 554.0 L124 554.0 L128 553.9 L132 551.8 L136 544.9 L140 531.2 L144 510.3 L148 488.9 L152 395.0 L156 451.0 L160 478.8 L164 493.0 L168 507.7 L172 519.7 L176 528.1 L180 534.2 L184 539.0 L188 542.8 L192 545.9 L196 548.3 L200 550.3 L204 551.9 L208 553.1 L212 553.9 L216 554.4 L220 554.8 L224 554.9 L228 555.0 L232 554.9 L236 554.7 L240 554.4 L244 553.9 L248 553.0 L252 552.0 L256 550.8 L260 549.3 L264 547.5 L268 545.4 L272 543.0 L276 540.3 L280 537.4 L284 534.0 L288 530.4 L292 526.4 L296 522.0 L300 517.5 L304 512.8 L308 507.9 L312 502.8 L316 497.5 L320 492.0 L324 486.4 L328 480.7 L332 475.0 L336 469.1 L340 463.0 L344 457.0 L348 451.0 L352 445.3 L356 439.0 L360 433.0 L364 426.0 L368 424.0 L372 425.0 L376 425.0 L380 426.0 L384 426.6 L388 427.0 L392 427.6 L396 428.0 L400 428.0 L404 428.6 L408 428.8 L412 428.9 L416 429.0 L420 429.0 L424 429.0 L428 429.0 L432 429.0 L436 429.0 L440 429.0 L444 428.0 L448 452.7 L452 463.6 L456 474.4 L460 484.0 L464 492.1 L468 498.8 L472 504.5 L476 509.6 L480 514.2 L484 518.3 L488 522.2 L492 525.6 L496 528.8 L500 531.7 L504 534.3 L508 536.7 L512 538.8 L516 540.8 L520 542.6 L524 544.0 L528 545.7 L532 547.0 L536 548.4 L540 549.5 L544 550.5 L548 551.4 L552 552.0 L556 552.8 L560 553.0 L564 553.8 L568 554.0 L572 554.5 L576 554.7 L580 554.9 L584 555.0 L588 555.0 L592 555.0 L596 555.0 L600 554.9 L604 554.7 L608 554.5 L612 554.0 L616 553.8 L620 553.3 L624 552.7 L628 552.0 L632 551.0 L636 550.0 L640 549.0 L644 548.0 L648 546.9 L652 545.6 L656 544.0 L660 542.8 L664 541.0 L668 539.6 L672 538.0 L676 536.0 L680 534.4 L684 532.5 L688 530.6 L692 528.4 L696 526.0 L700 523.7 L704 521.0 L708 518.6 L712 515.9 L716 513.0 L720 510.2 L724 507.1 L728 503.8 L732 500.3 L736 496.6 L740 492.8 L744 488.8 L748 484.6 L752 480.1 L756 475.8 L760 471.0 L764 466.0 L768 457.0 L772 442.0 L776 496.3 L780 505.6 L784 511.8 L788 514.9 L792 515.9 L796 516.0 L800 516.0 L800 800Z';
// WHITE_PATH: "vc" lettering outlines (Pacifico), drawn with a 9px white stroke to make it bolder
const WHITE_PATH =
  'M499.0 341.9Q509.3 341.9 514.8 348.8Q520.3 355.7 520.3 367.3Q520.3 388.6 512.1 400.5Q503.8 412.5 487.4 418.0Q455.9 428.3 420.2 428.3Q390.1 428.3 363.3 420.1Q343.5 452.3 319.5 486.6Q292.0 525.6 272.2 540.0Q252.3 554.4 226.9 554.4Q198.8 554.4 182.7 532.5Q166.6 510.6 162.5 463.3Q154.3 367.3 154.3 295.3V271.3Q155.0 248.7 166.6 239.8Q178.3 230.9 201.6 230.9Q219.4 230.9 228.0 238.8Q236.5 246.7 236.5 265.2Q236.5 344.0 246.1 470.1Q287.2 409.1 307.8 372.8Q297.5 352.9 297.5 325.5Q297.5 302.2 307.8 280.3Q318.1 258.3 335.9 244.6Q353.7 230.9 376.4 230.9Q396.2 230.9 408.6 245.0Q420.9 259.0 420.9 285.7Q420.9 316.6 404.5 356.3Q430.5 355.0 473.7 346.1L492.2 342.6Q494.2 341.9 499.0 341.9ZM449.7 416.0Q449.7 360.4 471.6 318.6Q493.6 276.8 528.5 254.2Q563.5 231.6 601.9 231.6Q639.6 231.6 660.5 253.9Q681.4 276.1 681.4 311.1Q681.4 339.9 668.7 359.8Q656.0 379.6 635.4 379.6Q622.4 379.6 614.5 373.5Q606.7 367.3 606.7 356.3Q606.7 351.5 608.0 345.4Q609.4 339.2 610.1 336.5Q613.5 326.2 613.5 317.3Q613.5 308.4 609.1 303.6Q604.6 298.8 596.4 298.8Q580.6 298.8 566.9 312.8Q553.2 326.9 545.0 350.9Q536.7 374.8 536.7 403.6Q536.7 483.1 606.0 483.1Q634.1 483.1 666.6 464.3Q699.2 445.4 730.7 407.7Q738.9 398.1 749.2 398.1Q758.1 398.1 763.3 406.4Q768.4 414.6 768.4 429.0Q768.4 455.0 755.4 471.5Q723.2 511.2 678.3 532.8Q633.4 554.4 591.6 554.4Q524.4 554.4 487.1 516.4Q449.7 478.3 449.7 416.0Z';

export const vastConnectLogoPaths = {lower: NAVY_PATH, lettering: WHITE_PATH};

export function VastConnectLogoAnimation({
  visible = true,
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

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Animated.View
            accessibilityRole="image"
            accessibilityLabel="Vast Connect logo"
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
                <Path d={NAVY_PATH} fill={navy} />
              </Svg>
            </Animated.View>

            <Animated.View style={[fill, styles.clip, {transform: [{translateX: windowX}]}]}>
              <Animated.View style={[fill, {transform: [{translateX: contentX}]}]}>
                <Svg viewBox="0 0 800 800" style={inner}>
                  <Path
                    d={WHITE_PATH}
                    fill="#fff"
                    stroke="#fff"
                    strokeWidth={9}
                    strokeLinejoin="round"
                  />
                </Svg>
              </Animated.View>
            </Animated.View>
          </Animated.View>
        </View>
      </View>
    </Modal>
  );
}

export default VastConnectLogoAnimation;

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
