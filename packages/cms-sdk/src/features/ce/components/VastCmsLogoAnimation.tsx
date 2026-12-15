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

// Vast CMS logo (viewBox 0 0 800 800)
// NAVY_PATH: teal lower half, its wavy top edge follows the bottom of the lettering
const NAVY_PATH =
  'M0 800 L0 474.0 L4 474.0 L8 474.0 L12 474.0 L16 474.0 L20 474.0 L24 474.0 L28 474.0 L32 474.0 L36 474.0 L40 474.0 L44 474.0 L48 473.7 L52 471.8 L56 467.7 L60 460.9 L64 452.8 L68 385.0 L72 436.0 L76 448.3 L80 454.5 L84 460.8 L88 466.0 L92 469.3 L96 471.3 L100 472.6 L104 473.3 L108 473.6 L112 473.5 L116 473.1 L120 472.4 L124 471.3 L128 469.7 L132 467.7 L136 465.1 L140 462.0 L144 458.2 L148 454.0 L152 449.3 L156 444.3 L160 438.9 L164 433.0 L168 427.0 L172 422.0 L176 416.0 L180 409.0 L184 408.0 L188 409.0 L192 409.0 L196 409.5 L200 409.8 L204 410.0 L208 410.0 L212 410.0 L216 410.0 L220 427.0 L224 434.4 L228 441.6 L232 447.7 L236 452.8 L240 456.8 L244 460.1 L248 462.8 L252 465.1 L256 467.1 L260 468.7 L264 470.0 L268 471.1 L272 472.0 L276 472.6 L280 473.0 L284 473.4 L288 473.7 L292 473.8 L296 473.7 L300 473.5 L304 473.0 L308 472.7 L312 472.1 L316 471.0 L320 470.4 L324 469.3 L328 468.0 L332 466.5 L336 464.8 L340 463.0 L344 461.0 L348 459.0 L352 457.0 L356 460.0 L360 465.5 L364 468.2 L368 470.5 L372 472.2 L376 473.1 L380 473.4 L384 473.2 L388 472.3 L392 470.5 L396 467.3 L400 462.2 L404 454.8 L408 445.2 L412 433.0 L416 421.0 L420 410.0 L424 399.0 L428 391.0 L432 382.0 L436 375.0 L440 432.2 L444 447.7 L448 459.7 L452 467.3 L456 471.2 L460 472.8 L464 473.4 L468 473.4 L472 472.9 L476 471.6 L480 469.2 L484 465.2 L488 459.0 L492 450.6 L496 440.5 L500 427.0 L504 416.0 L508 406.0 L512 397.0 L516 390.0 L520 383.0 L524 427.7 L528 441.7 L532 453.9 L536 462.3 L540 467.3 L544 470.0 L548 471.6 L552 472.6 L556 473.2 L560 473.6 L564 473.7 L568 473.5 L572 473.0 L576 472.7 L580 472.0 L584 471.2 L588 470.1 L592 468.8 L596 467.1 L600 465.2 L604 462.9 L608 460.3 L612 457.4 L616 454.3 L620 451.0 L624 447.0 L628 444.0 L632 440.0 L636 455.7 L640 461.6 L644 467.5 L648 472.3 L652 475.7 L656 477.8 L660 479.1 L664 479.9 L668 480.5 L672 480.8 L676 480.9 L680 480.9 L684 480.7 L688 480.4 L692 479.7 L696 478.7 L700 477.4 L704 475.8 L708 474.0 L712 472.0 L716 469.0 L720 469.0 L724 468.8 L728 468.0 L732 467.4 L736 466.6 L740 465.6 L744 464.4 L748 462.9 L752 461.2 L756 459.1 L760 456.7 L764 454.0 L768 450.8 L772 447.4 L776 443.6 L780 440.0 L784 435.0 L788 431.0 L792 423.0 L796 447.2 L800 449.9 L800 800Z';
// WHITE_PATH: "vcms" lettering outlines (Pacifico), drawn with a 9px white stroke to make it bolder
const WHITE_PATH =
  'M246.9 365.1Q252.1 365.1 254.9 368.6Q257.7 372.1 257.7 378.0Q257.7 388.7 253.5 394.8Q249.4 400.9 241.0 403.7Q225.1 408.9 207.0 408.9Q191.8 408.9 178.2 404.7Q168.1 421.0 156.0 438.4Q142.1 458.2 132.1 465.4Q122.0 472.7 109.1 472.7Q94.9 472.7 86.8 461.6Q78.6 450.5 76.5 426.6Q72.4 378.0 72.4 341.5V329.4Q72.7 317.9 78.6 313.4Q84.5 308.9 96.3 308.9Q105.3 308.9 109.7 312.9Q114.0 316.9 114.0 326.3Q114.0 366.2 118.9 430.0Q139.7 399.2 150.1 380.8Q144.9 370.7 144.9 356.8Q144.9 345.0 150.1 333.9Q155.3 322.8 164.3 315.9Q173.4 308.9 184.8 308.9Q194.9 308.9 201.1 316.0Q207.4 323.1 207.4 336.7Q207.4 352.3 199.0 372.4Q212.2 371.7 234.1 367.2L243.5 365.5Q244.5 365.1 246.9 365.1ZM221.9 402.6Q221.9 374.5 233.1 353.3Q244.2 332.2 261.9 320.7Q279.6 309.3 299.0 309.3Q318.1 309.3 328.7 320.5Q339.3 331.8 339.3 349.5Q339.3 364.1 332.8 374.2Q326.4 384.2 316.0 384.2Q309.4 384.2 305.4 381.1Q301.4 378.0 301.4 372.4Q301.4 370.0 302.1 366.9Q302.8 363.8 303.2 362.4Q304.9 357.2 304.9 352.6Q304.9 348.1 302.6 345.7Q300.4 343.3 296.2 343.3Q288.2 343.3 281.3 350.4Q274.4 357.5 270.2 369.7Q266.0 381.8 266.0 396.4Q266.0 436.6 301.1 436.6Q315.3 436.6 331.8 427.1Q348.3 417.5 364.3 398.5Q368.4 393.6 373.6 393.6Q378.1 393.6 380.7 397.8Q383.3 401.9 383.3 409.2Q383.3 422.4 376.7 430.7Q360.4 450.9 337.7 461.8Q315.0 472.7 293.8 472.7Q259.8 472.7 240.9 453.5Q221.9 434.2 221.9 402.6ZM355.9 414.4Q355.9 369.3 368.8 328.7Q371.9 318.6 379.0 313.9Q386.1 309.3 399.0 309.3Q405.9 309.3 408.7 311.0Q411.5 312.7 411.5 317.6Q411.5 323.1 406.2 342.6Q402.8 356.5 400.7 366.7Q398.6 376.9 397.2 392.2Q406.6 365.1 419.6 346.4Q432.6 327.7 446.3 318.5Q460.0 309.3 472.2 309.3Q484.3 309.3 489.4 314.8Q494.4 320.4 494.4 331.8Q494.4 342.9 487.8 372.1Q485.0 384.6 484.0 390.8Q501.3 348.1 522.5 328.7Q543.7 309.3 562.1 309.3Q584.6 309.3 584.6 331.8Q584.6 345.4 577.0 380.8Q570.4 411.0 570.4 420.7Q570.4 434.6 580.5 434.6Q587.4 434.6 597.0 426.1Q606.5 417.5 622.5 398.5Q626.6 393.6 631.9 393.6Q636.4 393.6 639.0 397.8Q641.6 401.9 641.6 409.2Q641.6 423.1 635.0 430.7Q620.1 449.1 602.9 460.9Q585.7 472.7 563.8 472.7Q546.1 472.7 537.1 462.5Q528.1 452.3 528.1 432.8Q528.1 423.1 532.9 398.1Q537.4 376.2 537.4 367.9Q537.4 362.4 533.6 362.4Q529.1 362.4 520.8 374.0Q512.5 385.6 504.1 404.7Q495.8 423.8 490.6 445.0Q486.8 461.6 481.7 467.2Q476.7 472.7 465.6 472.7Q454.1 472.7 448.4 461.8Q442.7 450.9 442.7 435.3Q442.7 422.1 446.2 397.1Q448.9 374.9 448.9 367.9Q448.9 362.4 445.1 362.4Q439.9 362.4 431.9 374.9Q423.9 387.4 416.5 406.8Q409.0 426.2 404.5 445.0Q400.7 461.3 395.7 467.0Q390.6 472.7 379.9 472.7Q366.7 472.7 361.3 458.9Q355.9 445.0 355.9 414.4ZM640.9 453.3Q640.9 444.3 647.5 437.7Q654.1 431.1 666.9 431.1Q671.4 431.1 677.5 432.0Q683.6 432.8 686.7 433.2Q686.3 424.1 682.7 416.2Q679.1 408.2 673.5 400.7Q667.9 393.3 663.1 387.7Q652.3 408.2 641.7 421.7Q631.2 435.3 618.7 447.4Q612.4 453.6 605.5 453.6Q599.9 453.6 596.4 449.7Q593.0 445.7 593.0 439.8Q593.0 432.8 597.8 426.9L602.3 421.4Q621.4 397.8 631.2 382.5Q637.1 372.4 645.0 355.6Q653.0 338.8 660.7 320.7Q667.3 305.4 688.1 305.4Q697.8 305.4 701.6 307.2Q705.4 308.9 705.4 312.7Q705.4 314.8 704.0 319.3Q702.7 323.8 700.2 328.3Q694.0 340.8 694.0 349.5Q694.0 354.7 697.6 361.0Q701.3 367.2 708.9 376.6Q720.0 391.2 725.7 401.4Q731.5 411.6 731.5 423.8Q731.5 427.3 730.8 433.5Q747.8 426.9 770.7 398.5Q774.8 393.6 780.1 393.6Q784.6 393.6 787.2 397.8Q789.8 401.9 789.8 409.2Q789.8 422.4 783.2 430.7Q765.8 452.3 750.0 460.1Q734.2 467.9 711.0 468.6Q697.1 480.4 678.0 480.4Q660.0 480.4 650.4 472.0Q640.9 463.7 640.9 453.3Z';

export const vastCmsLogoPaths = {lower: NAVY_PATH, lettering: WHITE_PATH};

export function VastCmsLogoAnimation({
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
            accessibilityLabel="Vast CMS logo"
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

export default VastCmsLogoAnimation;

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
