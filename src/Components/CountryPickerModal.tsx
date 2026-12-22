import React, { FC, useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import FONTS from '../Assets/Fonts';
import COLORS from '../Utilities/Colors';
import { horizontalScale, responsiveFontSize, verticalScale } from '../Utilities/Metrics';
import { CustomText } from './CustomText';

export type CountryCode = string;

export type SelectedCountry = {
  cca2: CountryCode;
  dialCode: string;
};

export const DEFAULT_COUNTRY: SelectedCountry = {
  cca2: 'IN',
  dialCode: '+91',
};

type CountryPickerModalProps = {
  visible: boolean;
  selectedCountry: SelectedCountry;
  onSelect: (country: SelectedCountry) => void;
  onClose: () => void;
};

/** Countries offered on the login screen (web replacement for react-native-country-picker-modal). */
const COUNTRIES: { cca2: string; name: string; dialCode: string }[] = [
  { cca2: 'IN', name: 'India', dialCode: '+91' },
  { cca2: 'AE', name: 'United Arab Emirates', dialCode: '+971' },
  { cca2: 'AF', name: 'Afghanistan', dialCode: '+93' },
  { cca2: 'AR', name: 'Argentina', dialCode: '+54' },
  { cca2: 'AT', name: 'Austria', dialCode: '+43' },
  { cca2: 'AU', name: 'Australia', dialCode: '+61' },
  { cca2: 'BD', name: 'Bangladesh', dialCode: '+880' },
  { cca2: 'BE', name: 'Belgium', dialCode: '+32' },
  { cca2: 'BH', name: 'Bahrain', dialCode: '+973' },
  { cca2: 'BR', name: 'Brazil', dialCode: '+55' },
  { cca2: 'BT', name: 'Bhutan', dialCode: '+975' },
  { cca2: 'CA', name: 'Canada', dialCode: '+1' },
  { cca2: 'CH', name: 'Switzerland', dialCode: '+41' },
  { cca2: 'CN', name: 'China', dialCode: '+86' },
  { cca2: 'DE', name: 'Germany', dialCode: '+49' },
  { cca2: 'DK', name: 'Denmark', dialCode: '+45' },
  { cca2: 'EG', name: 'Egypt', dialCode: '+20' },
  { cca2: 'ES', name: 'Spain', dialCode: '+34' },
  { cca2: 'FI', name: 'Finland', dialCode: '+358' },
  { cca2: 'FR', name: 'France', dialCode: '+33' },
  { cca2: 'GB', name: 'United Kingdom', dialCode: '+44' },
  { cca2: 'HK', name: 'Hong Kong', dialCode: '+852' },
  { cca2: 'ID', name: 'Indonesia', dialCode: '+62' },
  { cca2: 'IE', name: 'Ireland', dialCode: '+353' },
  { cca2: 'IL', name: 'Israel', dialCode: '+972' },
  { cca2: 'IT', name: 'Italy', dialCode: '+39' },
  { cca2: 'JP', name: 'Japan', dialCode: '+81' },
  { cca2: 'KE', name: 'Kenya', dialCode: '+254' },
  { cca2: 'KR', name: 'South Korea', dialCode: '+82' },
  { cca2: 'KW', name: 'Kuwait', dialCode: '+965' },
  { cca2: 'LK', name: 'Sri Lanka', dialCode: '+94' },
  { cca2: 'MV', name: 'Maldives', dialCode: '+960' },
  { cca2: 'MX', name: 'Mexico', dialCode: '+52' },
  { cca2: 'MY', name: 'Malaysia', dialCode: '+60' },
  { cca2: 'NG', name: 'Nigeria', dialCode: '+234' },
  { cca2: 'NL', name: 'Netherlands', dialCode: '+31' },
  { cca2: 'NO', name: 'Norway', dialCode: '+47' },
  { cca2: 'NP', name: 'Nepal', dialCode: '+977' },
  { cca2: 'NZ', name: 'New Zealand', dialCode: '+64' },
  { cca2: 'OM', name: 'Oman', dialCode: '+968' },
  { cca2: 'PH', name: 'Philippines', dialCode: '+63' },
  { cca2: 'PK', name: 'Pakistan', dialCode: '+92' },
  { cca2: 'PL', name: 'Poland', dialCode: '+48' },
  { cca2: 'PT', name: 'Portugal', dialCode: '+351' },
  { cca2: 'QA', name: 'Qatar', dialCode: '+974' },
  { cca2: 'RU', name: 'Russia', dialCode: '+7' },
  { cca2: 'SA', name: 'Saudi Arabia', dialCode: '+966' },
  { cca2: 'SE', name: 'Sweden', dialCode: '+46' },
  { cca2: 'SG', name: 'Singapore', dialCode: '+65' },
  { cca2: 'TH', name: 'Thailand', dialCode: '+66' },
  { cca2: 'TR', name: 'Turkey', dialCode: '+90' },
  { cca2: 'US', name: 'United States', dialCode: '+1' },
  { cca2: 'VN', name: 'Vietnam', dialCode: '+84' },
  { cca2: 'ZA', name: 'South Africa', dialCode: '+27' },
];

const CountryPickerModal: FC<CountryPickerModalProps> = ({
  visible,
  selectedCountry,
  onSelect,
  onClose,
}) => {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^\+/, '');
    if (!q) {
      return COUNTRIES;
    }
    return COUNTRIES.filter(
      c =>
        c.name.toLowerCase().includes(q) ||
        c.cca2.toLowerCase() === q ||
        c.dialCode.replace('+', '').startsWith(q),
    );
  }, [query]);

  const close = () => {
    setQuery('');
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={close}>
      <Pressable style={styles.overlay} onPress={close}>
        <Pressable style={styles.sheet} onPress={() => {}}>
          <View style={styles.header}>
            <CustomText fontFamily="plusBold" fontSize={16} color={COLORS.primaryText}>
              Select Country
            </CustomText>
            <TouchableOpacity onPress={close} hitSlop={10}>
              <CustomText fontFamily="plusSemiBold" fontSize={13} color={COLORS.primaryBlue}>
                Close
              </CustomText>
            </TouchableOpacity>
          </View>

          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search country or code..."
            placeholderTextColor={COLORS.placeholder}
            style={styles.search}
            autoFocus
          />

          <FlatList
            data={filtered}
            keyExtractor={item => item.cca2}
            style={styles.list}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => {
              const isSelected = item.cca2 === selectedCountry.cca2;
              return (
                <TouchableOpacity
                  activeOpacity={0.7}
                  style={[styles.row, isSelected && styles.rowSelected]}
                  onPress={() => {
                    onSelect({ cca2: item.cca2, dialCode: item.dialCode });
                    close();
                  }}
                >
                  <CustomText fontFamily="plusMedium" fontSize={14} color={COLORS.primaryText}>
                    {item.name}
                  </CustomText>
                  <CustomText fontFamily="plusRegular" fontSize={13} color={COLORS.secondaryText}>
                    {item.dialCode}
                  </CustomText>
                </TouchableOpacity>
              );
            }}
            ListEmptyComponent={
              <CustomText
                fontFamily="plusRegular"
                fontSize={13}
                color={COLORS.secondaryText}
                style={styles.empty}
              >
                No country found
              </CustomText>
            }
          />
        </Pressable>
      </Pressable>
    </Modal>
  );
};

export default CountryPickerModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  sheet: {
    width: '100%',
    maxWidth: 440,
    maxHeight: '80%',
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: horizontalScale(18),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: verticalScale(12),
  },
  search: {
    height: verticalScale(44),
    borderWidth: 1,
    borderColor: COLORS.disabledMain,
    borderRadius: horizontalScale(10),
    paddingHorizontal: horizontalScale(14),
    fontFamily: FONTS.plusRegular,
    fontSize: responsiveFontSize(14),
    color: COLORS.primaryText,
    marginBottom: verticalScale(8),
  },
  list: {
    flexGrow: 0,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: verticalScale(12),
    paddingHorizontal: horizontalScale(8),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    borderRadius: 8,
  },
  rowSelected: {
    backgroundColor: COLORS.softBlueBg,
  },
  empty: {
    textAlign: 'center',
    paddingVertical: verticalScale(20),
  },
});
