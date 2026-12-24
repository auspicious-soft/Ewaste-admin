import React, { FC, useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import FONTS from '../../Assets/Fonts';
import ICONS from '../../Assets/Icons';
import COLORS from '../../Utilities/Colors';
import { useSheetLayout } from '../../Utilities/ModalLayout';
import {
  horizontalScale,
  responsiveFontSize,
  verticalScale,
} from '../../Utilities/Metrics';
import CustomIcon from '../CustomIcon';
import { CustomText } from '../CustomText';

type SelectionPickerModalProps = {
  visible: boolean;
  title: string;
  items: string[];
  selectedValue?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  onSelect: (value: string) => void;
  onClose: () => void;
};

const SelectionPickerModal: FC<SelectionPickerModalProps> = ({
  visible,
  title,
  items,
  selectedValue,
  searchPlaceholder = 'Search...',
  emptyText = 'No results found',
  onSelect,
  onClose,
}) => {
  const insets = useSafeAreaInsets();
  const sheetLayout = useSheetLayout();
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (visible) {
      setSearchQuery('');
    }
  }, [visible]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return items;
    }
    return items.filter(item => item.toLowerCase().includes(query));
  }, [items, searchQuery]);

  const handleSelectItem = (value: string) => {
    onSelect(value);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={[styles.overlay, sheetLayout.overlay]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable style={styles.backdrop} onPress={onClose} />

        <View
          style={[
            styles.sheetContainer,
            sheetLayout.sheet,
            { paddingBottom: Math.max(insets.bottom, verticalScale(16)) },
          ]}
        >
          <View style={styles.handle} />

          <View style={styles.headerRow}>
            <CustomText
              fontFamily="plusBold"
              fontSize={16}
              color={COLORS.primaryText}
            >
              {title}
            </CustomText>

            <TouchableOpacity
              activeOpacity={0.7}
              hitSlop={12}
              onPress={onClose}
              style={styles.closeButton}
            >
              <CustomText
                fontFamily="plusSemiBold"
                fontSize={14}
                color={COLORS.secondaryText}
              >
                ✕
              </CustomText>
            </TouchableOpacity>
          </View>

          <View style={styles.searchBox}>
            <TextInput
              style={styles.searchInput}
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder={searchPlaceholder}
              placeholderTextColor={COLORS.placeholder}
              autoCorrect={false}
              clearButtonMode="while-editing"
            />
          </View>

          <FlatList
            data={filteredItems}
            keyExtractor={item => item}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            initialNumToRender={20}
            maxToRenderPerBatch={25}
            windowSize={10}
            style={styles.listContainer}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <CustomText
                  fontFamily="plusRegular"
                  fontSize={13}
                  color={COLORS.mutedText}
                >
                  {emptyText}
                </CustomText>
              </View>
            }
            renderItem={({ item }) => {
              const isSelected =
                selectedValue?.toLowerCase() === item.toLowerCase();
              return (
                <TouchableOpacity
                  activeOpacity={0.75}
                  style={[
                    styles.itemRow,
                    isSelected && styles.itemRowSelected,
                  ]}
                  onPress={() => handleSelectItem(item)}
                >
                  <CustomText
                    fontFamily={isSelected ? 'plusSemiBold' : 'plusRegular'}
                    fontSize={14}
                    color={
                      isSelected ? COLORS.primaryBlue : COLORS.primaryText
                    }
                    style={styles.itemText}
                  >
                    {item}
                  </CustomText>

                  {isSelected && (
                    <View style={styles.selectedCheck}>
                      <CustomIcon
                        Icon={ICONS.checkIcon}
                        width={verticalScale(11)}
                        height={verticalScale(11)}
                      />
                    </View>
                  )}
                </TouchableOpacity>
              );
            }}
          />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default SelectionPickerModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
  },
  sheetContainer: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    backgroundColor: COLORS.white,
    borderTopLeftRadius: horizontalScale(24),
    borderTopRightRadius: horizontalScale(24),
    paddingHorizontal: horizontalScale(20),
    // Percent of the live window (not deviceHeight, which is fixed at load and at least
    // 640px) so the sheet never runs past the top of a short or zoomed-in window
    height: '80%',
    maxHeight: 640,
  },
  handle: {
    width: horizontalScale(40),
    height: verticalScale(4),
    borderRadius: verticalScale(2),
    backgroundColor: COLORS.fadeWhite,
    alignSelf: 'center',
    marginTop: verticalScale(10),
    marginBottom: verticalScale(14),
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: verticalScale(12),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.strokeBorder,
  },
  closeButton: {
    width: verticalScale(28),
    height: verticalScale(28),
    borderRadius: verticalScale(14),
    backgroundColor: COLORS.fadeWhite,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBox: {
    height: verticalScale(44),
    borderWidth: 1,
    borderColor: COLORS.strokeBorder,
    borderRadius: horizontalScale(12),
    backgroundColor: COLORS.fadeWhite,
    paddingHorizontal: horizontalScale(14),
    justifyContent: 'center',
    marginTop: verticalScale(12),
    marginBottom: verticalScale(8),
  },
  searchInput: {
    fontFamily: FONTS.plusRegular,
    fontSize: responsiveFontSize(14),
    color: COLORS.primaryText,
    paddingVertical: 0,
  },
  listContainer: {
    flex: 1,
  },
  listContent: {
    paddingVertical: verticalScale(6),
    gap: verticalScale(8),
  },
  emptyContainer: {
    paddingVertical: verticalScale(28),
    alignItems: 'center',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: horizontalScale(14),
    paddingVertical: verticalScale(12),
    borderRadius: horizontalScale(12),
    borderWidth: 1,
    borderColor: COLORS.strokeBorder,
    backgroundColor: COLORS.white,
  },
  itemRowSelected: {
    borderColor: COLORS.primaryBlue,
    backgroundColor: COLORS.softBlueBg,
  },
  itemText: {
    flex: 1,
    marginRight: horizontalScale(8),
  },
  selectedCheck: {
    width: verticalScale(20),
    height: verticalScale(20),
    borderRadius: verticalScale(10),
    backgroundColor: COLORS.primaryBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
