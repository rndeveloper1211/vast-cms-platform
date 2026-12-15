import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {languageOptions, useTranslation} from '../../i18n';
import {CmsRadioButton} from '../../ui/CmsSelection';
import {usePalette} from '../../theme/context';
import {Panel} from '../../debug/ui';

export function LanguagesScreen({navigation}: {navigation: {goBack: () => void}}) {
  const p = usePalette();
  const {language, setLanguage, t} = useTranslation();

  function selectLanguage(code: typeof language) {
    setLanguage(code);
    navigation.goBack();
  }

  return (
      <Panel>
        <Text style={[styles.title, {color: p.text}]}>{t('profile.chooseLanguage')}</Text>
        <Text style={[styles.subtitle, {color: p.textMuted}]}>{t('profile.languageHint')}</Text>
        <View style={styles.options} accessibilityRole="radiogroup" accessibilityLabel={t('profile.languageGroup')}>
          {languageOptions.map(option => (
            <View key={option.code} style={[styles.option, {borderBottomColor: p.border}]}>
              <CmsRadioButton
                label={option.nativeName + '  (' + option.englishName + ')'}
                selected={language === option.code}
                onPress={() => selectLanguage(option.code)}
              />
            </View>
          ))}
        </View>
      </Panel>
  );
}

const styles = StyleSheet.create({
  title: {fontSize: 22, fontWeight: '800', marginBottom: 4},
  subtitle: {fontSize: 14, marginBottom: 12},
  options: {marginTop: 4},
  option: {borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 3},
});

