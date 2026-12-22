import React, { FC, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { launchCamera } from 'react-native-image-picker';

import ICONS from '../../Assets/Icons';
import CustomIcon from '../../Components/CustomIcon';
import { CustomText } from '../../Components/CustomText';
import { showToast } from '../../Components/CustomToast';
import { CreatePickupScreenProps } from '../../Typings/route';
import COLORS from '../../Utilities/Colors';
import { horizontalScale, verticalScale } from '../../Utilities/Metrics';
import Step1ChooseWaste, { WASTE_CATEGORIES } from './Step1ChooseWaste';
import Step2PickupDetails, { getBookableDates } from './Step2PickupDetails';
import Step3Review from './Step3Review';
import RequestSentSuccess from './RequestSentSuccess';
import { useAddresses } from '../../Services/Apis/address/getAddressesApi';

import { cancelPickupOrder } from '../../Services/Apis/orders/cancelOrderApi';
import { placePickupOrder } from '../../Services/Apis/orders/placeOrderApi';
import {
  type ApiOrder,
  DEFAULT_SLOTS,
  toActivePickup,
} from '../../Services/Apis/orders/types';

import {
  formatSlotLabel,
  getErrorMessage,
  isSlotInPast,
} from '../../Utilities/Formatters';

import { PickupDetailsData, WasteCategory, WasteItemData } from './types';

const STEPS = [
  { id: 1, label: 'Choose Your Waste' },
  { id: 2, label: 'Pickup Details' },
  { id: 3, label: 'Review' },
];

/** First bookable date + slot: today if a slot is still open, otherwise tomorrow. */
const getDefaultSchedule = () => {
  const dates = getBookableDates();
  for (const date of dates) {
    const slot = DEFAULT_SLOTS.find(s => !isSlotInPast(date.id, s));
    if (slot) {
      return {
        date: date.label,
        dateValue: date.id,
        slot,
        timeSlot: formatSlotLabel(slot),
      };
    }
  }
  const fallback = dates[1] ?? dates[0];
  return {
    date: fallback.label,
    dateValue: fallback.id,
    slot: DEFAULT_SLOTS[0],
    timeSlot: formatSlotLabel(DEFAULT_SLOTS[0]),
  };
};

const CreatePickup: FC<CreatePickupScreenProps> = ({ navigation, route }) => {
  const paramCatId = route.params?.categoryId;
  const initialCategory = paramCatId
    ? WASTE_CATEGORIES.find(c => c.id === paramCatId)
    : undefined;
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);
  const [createdOrder, setCreatedOrder] = useState<ApiOrder | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    initialCategory ? initialCategory.id : null,
  );

  // Waste items configured in Step 1 (empty if no category is selected)
  const [items, setItems] = useState<WasteItemData[]>(
    initialCategory
      ? [
          {
            id: 'item-1',
            categoryId: initialCategory.id,
            title:
              initialCategory.title === 'Smartphones'
                ? 'Smart Phones'
                : initialCategory.title,
            subtitle: initialCategory.subtitle,
            quantity: 1,
            photoUri: null,
          },
        ]
      : [],
  );

  // Sync selected category if navigated with route params
  useEffect(() => {
    if (route.params?.categoryId) {
      const cat = WASTE_CATEGORIES.find(c => c.id === route.params?.categoryId);
      if (cat) {
        setSelectedCategoryId(cat.id);
        setItems([
          {
            id: 'item-1',
            categoryId: cat.id,
            title: cat.title === 'Smartphones' ? 'Smart Phones' : cat.title,
            subtitle: cat.subtitle,
            quantity: 1,
            photoUri: null,
          },
        ]);
      }
    }
  }, [route.params?.categoryId]);

  const { selectedAddress: activeGlobalAddress } = useAddresses();

  // Step 2 details state matching the Step 2 design
  const [pickupDetails, setPickupDetails] = useState<PickupDetailsData>({
    address: activeGlobalAddress
      ? {
          id: activeGlobalAddress.id,
          label: activeGlobalAddress.label,
          address: activeGlobalAddress.address,
        }
      : { id: '', label: '', address: '' },
    ...getDefaultSchedule(),
    instructions: '',
  });

  // Keep pickupDetails.address synchronized with active address
  useEffect(() => {
    setPickupDetails(prev => ({
      ...prev,
      address: activeGlobalAddress
        ? {
            id: activeGlobalAddress.id,
            label: activeGlobalAddress.label,
            address: activeGlobalAddress.address,
          }
        : { id: '', label: '', address: '' },
    }));
  }, [activeGlobalAddress]);

  // Handle back button press
  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev: number) => (prev - 1) as 1 | 2 | 3);
    } else {
      navigation.goBack();
    }
  };

  // Handle Next Step button
  const handleNext = () => {
    if (currentStep === 1) {
      if (items.length === 0) {
        return;
      }
      setCurrentStep(2);
    } else if (currentStep === 2) {
      if (validateDetails()) {
        setCurrentStep(3);
      }
    } else {
      handleSubmit();
    }
  };

  const validateDetails = () => {
    if (!pickupDetails.address.id) {
      showToast({
        type: 'error',
        title: 'Pickup address',
        message: 'Please add a pickup address first.',
      });
      return false;
    }
    if (!pickupDetails.dateValue || !pickupDetails.slot) {
      showToast({
        type: 'error',
        title: 'Pickup time',
        message: 'Please choose a pickup date and time.',
      });
      return false;
    }
    if (isSlotInPast(pickupDetails.dateValue, pickupDetails.slot)) {
      showToast({
        type: 'error',
        title: 'Pickup time',
        message:
          'That time slot has already started. Please choose a later slot.',
      });
      return false;
    }
    return true;
  };

  // Step 3 submission: upload photos, then book the pickup
  const handleSubmit = async () => {
    if (isSubmitting) {
      return;
    }
    if (!validateDetails()) {
      setCurrentStep(2);
      return;
    }
    try {
      setIsSubmitting(true);
      const order = await placePickupOrder({
        addressId: pickupDetails.address.id,
        date: pickupDetails.dateValue,
        slot: pickupDetails.slot,
        items: items.map(item => ({
          categoryId: item.categoryId,
          quantity: item.quantity,
          photos:
            item.photos && item.photos.length > 0
              ? item.photos
              : item.photoUri
              ? [item.photoUri]
              : [],
        })),
      });
      setCreatedOrder(order);
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Booking failed',
        message: getErrorMessage(
          error,
          'Could not book the pickup. Please try again.',
        ),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Category selection handler in Step 1
  const handleSelectCategory = (category: WasteCategory) => {
    setSelectedCategoryId(category.id);
    const itemTitle =
      category.title === 'Smartphones' ? 'Smart Phones' : category.title;

    // Add item if empty or update primary item title/subtitle
    setItems(prevItems => {
      if (prevItems.length === 0) {
        return [
          {
            id: `item-${Date.now()}`,
            categoryId: category.id,
            title: itemTitle,
            subtitle: category.subtitle,
            quantity: 1,
            photoUri: null,
          },
        ];
      }
      return prevItems.map((item, index) => {
        if (index === 0) {
          return {
            ...item,
            categoryId: category.id,
            title: itemTitle,
            subtitle: category.subtitle,
          };
        }
        return item;
      });
    });
  };

  // Update specific item category from dropdown picker
  const handleUpdateItemCategory = (id: string, category: WasteCategory) => {
    setSelectedCategoryId(category.id);
    const itemTitle =
      category.title === 'Smartphones' ? 'Smart Phones' : category.title;
    setItems(prevItems =>
      prevItems.map(item => {
        if (item.id === id) {
          return {
            ...item,
            categoryId: category.id,
            title: itemTitle,
            subtitle: category.subtitle,
          };
        }
        return item;
      }),
    );
  };

  // Stepper quantity update
  const handleUpdateItemQuantity = (id: string, delta: number) => {
    if (delta < 0) {
      const targetItem = items.find(item => item.id === id);
      if (targetItem && targetItem.quantity <= 1) {
        if (items.length > 1) {
          handleRemoveItem(id);
        }
        return;
      }
    }
    setItems(prevItems =>
      prevItems.map(item => {
        if (item.id === id) {
          const newQty = Math.max(1, item.quantity + delta);
          return { ...item, quantity: newQty };
        }
        return item;
      }),
    );
  };

  const addPhotosToItem = (id: string, pickedUris: string[]) => {
    if (pickedUris.length === 0) return;
    setItems(prevItems =>
      prevItems.map(item => {
        if (item.id === id) {
          const currentPhotos =
            item.photos && item.photos.length > 0
              ? item.photos
              : item.photoUri
              ? [item.photoUri]
              : [];
          const updatedPhotos = [...currentPhotos, ...pickedUris];
          return {
            ...item,
            photos: updatedPhotos,
            photoUri: updatedPhotos[0] || null,
          };
        }
        return item;
      }),
    );
  };

  // Add photo only from the camera (no gallery option or alert on close)
  const handlePickPhoto = async (id: string) => {
    try {
      const response = await launchCamera({
        mediaType: 'photo',
        quality: 0.8,
        saveToPhotos: true,
      });

      if (response.didCancel) {
        return;
      }

      if (response.errorCode) {
        console.warn('Camera Error: ', response.errorMessage);
        return;
      }

      const pickedUris =
        (response.assets?.map(a => a.uri).filter(Boolean) as string[]) || [];

      if (pickedUris.length > 0) {
        addPhotosToItem(id, pickedUris);
      }
    } catch (error) {
      console.warn('Failed to launch camera: ', error);
    }
  };

  // Remove selected photo (either specific photo or all)
  const handleRemovePhoto = (id: string, photoUriToRemove?: string) => {
    setItems(prevItems =>
      prevItems.map(item => {
        if (item.id === id) {
          const currentPhotos =
            item.photos && item.photos.length > 0
              ? item.photos
              : item.photoUri
              ? [item.photoUri]
              : [];
          const updatedPhotos = photoUriToRemove
            ? currentPhotos.filter(uri => uri !== photoUriToRemove)
            : [];
          return {
            ...item,
            photos: updatedPhotos,
            photoUri: updatedPhotos[0] || null,
          };
        }
        return item;
      }),
    );
  };

  // Add another item
  const handleAddItem = (category?: WasteCategory) => {
    const chosenCat =
      category ||
      (selectedCategoryId &&
        WASTE_CATEGORIES.find(c => c.id === selectedCategoryId)) ||
      WASTE_CATEGORIES[0];

    setSelectedCategoryId(chosenCat.id);

    const newItem: WasteItemData = {
      id: `item-${Date.now()}`,
      categoryId: chosenCat.id,
      title:
        chosenCat.title === 'Smartphones' ? 'Smart Phones' : chosenCat.title,
      subtitle: chosenCat.subtitle,
      quantity: 1,
      photoUri: null,
    };

    setItems(prev => [...prev, newItem]);
  };

  // Remove item
  const handleRemoveItem = (id: string) => {
    setItems(prev => {
      const remaining = prev.filter(item => item.id !== id);
      if (remaining.length === 0) {
        setSelectedCategoryId(null);
      } else {
        setSelectedCategoryId(remaining[remaining.length - 1].categoryId);
      }
      return remaining;
    });
  };

  // If request has been submitted, show the Request sent confirmation screen
  if (createdOrder) {
    const tracking = toActivePickup(createdOrder);
    return (
      <RequestSentSuccess
        items={items}
        details={pickupDetails}
        requestId={createdOrder.orderId}
        status={tracking.collector ? 'confirmed' : 'waiting'}
        collector={tracking.collector}
        canCancel={tracking.canCancel}
        onBack={() => {
          setCreatedOrder(null);
          navigation.navigate('tabs', {
            screen: 'home',
          });
        }}
        onCancelPickup={() => cancelPickupOrder(createdOrder._id)}
      />
    );
  }

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      {/* Top Header Bar */}
      <View style={styles.header}>
        {/* Back Button */}
        <TouchableOpacity
          activeOpacity={0.7}
          hitSlop={10}
          onPress={handleBack}
          style={styles.backButton}
        >
          <CustomIcon
            Icon={ICONS.backButton}
            width={verticalScale(32)}
            height={verticalScale(32)}
          />
        </TouchableOpacity>

        {/* Center Title */}
        <CustomText
          fontFamily="plusBold"
          fontSize={19}
          color={COLORS.black}
          style={styles.headerTitle}
        >
          Book Pickup
        </CustomText>

        {/* Step Indicator */}
        <CustomText
          fontFamily="plusBold"
          fontSize={11}
          color={COLORS.secondaryText}
        >
          {`${currentStep}/3`}
        </CustomText>
      </View>

      {/* Progress Bars & Step Labels */}
      <View style={styles.stepperContainer}>
        <View style={styles.stepsRow}>
          {STEPS.map((step, index) => {
            const isStepActive = step.id <= currentStep;
            const alignment =
              index === 0 ? 'flex-start' : index === 1 ? 'center' : 'flex-end';
            const textAlign: 'left' | 'center' | 'right' =
              index === 0 ? 'left' : index === 1 ? 'center' : 'right';

            return (
              <TouchableOpacity
                key={step.id}
                activeOpacity={0.7}
                style={[styles.stepColumn, { alignItems: alignment }]}
                onPress={() => setCurrentStep(step.id as 1 | 2 | 3)}
              >
                {/* Progress Bar Segment */}
                <View
                  style={[
                    styles.progressSegment,
                    isStepActive ? styles.barActive : styles.barInactive,
                  ]}
                />

                {/* Step Label: 1st left-aligned, 2nd center-aligned, 3rd right-aligned */}
                <CustomText
                  fontFamily="plusMedium"
                  fontSize={10}
                  color={isStepActive ? COLORS.primaryBlue : COLORS.mutedText}
                  style={[
                    styles.stepLabel,
                    { textAlign, alignSelf: alignment },
                  ]}
                  numberOfLines={1}
                >
                  {step.label}
                </CustomText>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Scrollable Step Content */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Step 1: Choose Your Waste */}
        {currentStep === 1 && (
          <Step1ChooseWaste
            selectedCategoryId={selectedCategoryId}
            showCategoryGrid={items.length === 0}
            onSelectCategory={handleSelectCategory}
            items={items}
            onUpdateItemCategory={handleUpdateItemCategory}
            onUpdateItemQuantity={handleUpdateItemQuantity}
            onPickPhoto={handlePickPhoto}
            onRemovePhoto={handleRemovePhoto}
            onAddItem={handleAddItem}
            onRemoveItem={handleRemoveItem}
          />
        )}

        {/* Step 2: Pickup Details (Matches Step 2 Screenshot) */}
        {currentStep === 2 && (
          <Step2PickupDetails
            selectedAddress={pickupDetails.address}
            selectedDate={pickupDetails.dateValue}
            onSelectDate={(dateValue: string, label: string) =>
              setPickupDetails(prev => {
                // keep the slot only if it is still bookable on the new day
                const slotStillValid =
                  prev.slot && !isSlotInPast(dateValue, prev.slot);
                return {
                  ...prev,
                  dateValue,
                  date: label,
                  slot: slotStillValid ? prev.slot : '',
                  timeSlot: slotStillValid ? prev.timeSlot : '',
                };
              })
            }
            selectedTimeSlot={pickupDetails.slot}
            onSelectTimeSlot={(slot: string, timeSlot: string) =>
              setPickupDetails(prev => ({ ...prev, slot, timeSlot }))
            }
            onAddNewAddress={() => {
              navigation.navigate('editAddress', { mode: 'add' });
            }}
          />
        )}

        {/* Step 3: Review Component */}
        {currentStep === 3 && (
          <Step3Review
            items={items}
            details={pickupDetails}
            onEditItems={() => setCurrentStep(1)}
            onEditDetails={() => setCurrentStep(2)}
          />
        )}
      </ScrollView>

      {/* Fixed Bottom CTA Button */}
      <View style={styles.bottomBarContainer}>
        <TouchableOpacity
          activeOpacity={currentStep === 1 && items.length === 0 ? 1 : 0.85}
          disabled={(currentStep === 1 && items.length === 0) || isSubmitting}
          style={[
            styles.ctaButton,
            currentStep === 1 && items.length === 0 && styles.ctaButtonDisabled,
          ]}
          onPress={handleNext}
        >
          {isSubmitting ? (
            <ActivityIndicator size="small" color={COLORS.white} />
          ) : (
            <>
              {currentStep === 3 && (
                <CustomIcon
                  Icon={ICONS.checkIcon}
                  width={verticalScale(16)}
                  height={verticalScale(16)}
                />
              )}

              <CustomText
                fontFamily="plusSemiBold"
                fontSize={14}
                color={COLORS.white}
              >
                {currentStep === 3 ? 'Book Now' : 'Next Step'}
              </CustomText>

              {currentStep !== 3 && (
                <CustomIcon
                  Icon={ICONS.arrowRight}
                  width={verticalScale(16)}
                  height={verticalScale(16)}
                />
              )}
            </>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default CreatePickup;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(6),
    paddingBottom: verticalScale(14),
    backgroundColor: COLORS.white,
  },
  backButton: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    textAlign: 'center',
  },
  stepperContainer: {
    paddingHorizontal: horizontalScale(20),
    paddingBottom: verticalScale(12),
    backgroundColor: COLORS.white,
  },
  stepsRow: {
    flexDirection: 'row',
    gap: horizontalScale(10),
  },
  stepColumn: {
    flex: 1,
  },
  progressSegment: {
    width: '100%',
    alignSelf: 'stretch',
    height: verticalScale(6),
    borderRadius: verticalScale(100),
  },
  barActive: {
    backgroundColor: COLORS.primaryBlue,
  },
  barInactive: {
    backgroundColor: COLORS.disabledMain,
  },
  stepLabel: {
    marginTop: verticalScale(6),
  },
  scrollContent: {
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(4),
    paddingBottom: verticalScale(30),
  },
  bottomBarContainer: {
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(10),
    paddingBottom: verticalScale(16),
    backgroundColor: COLORS.white,
  },
  waitingNoticeText: {
    textAlign: 'center',
    marginBottom: verticalScale(12),
  },
  ctaButton: {
    backgroundColor: COLORS.primaryBlue,
    borderRadius: verticalScale(10),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: horizontalScale(8),
    paddingVertical: verticalScale(14),
  },
  ctaButtonDisabled: {
    backgroundColor: COLORS.disabledMain,
    opacity: 0.6,
  },
});
