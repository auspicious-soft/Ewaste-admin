import React, { FC } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ICONS from '../../Assets/Icons';
import CustomIcon from '../../Components/CustomIcon';
import { CustomText } from '../../Components/CustomText';
import {
  type ApiUserReport,
  useUserReports,
} from '../../Services/Apis/orders/getUserReportsApi';
import {
  REPORT_ISSUE_LABELS,
  type ReportStatus as ReportStatusValue,
} from '../../Services/Apis/orders/reportProblemApi';
import {
  usePullToRefresh,
  useRefreshOnFocus,
} from '../../Services/useRefreshOnFocus';
import { ReportStatusScreenProps } from '../../Typings/route';
import COLORS from '../../Utilities/Colors';
import {
  formatLongDate,
  formatOrderId,
  formatShortDate,
  formatTime,
} from '../../Utilities/Formatters';
import { horizontalScale, verticalScale } from '../../Utilities/Metrics';

const STATUS_BADGE: Record<
  ReportStatusValue,
  { label: string; color: string; background: string }
> = {
  OPEN: {
    label: 'Submitted',
    color: COLORS.primaryBlue,
    background: COLORS.softBlueBg,
  },
  IN_REVIEW: {
    label: 'Under review',
    color: COLORS.warningAmber,
    background: COLORS.lightyellowbackground,
  },
  RESOLVED: {
    label: 'Resolved',
    color: COLORS.successGreen,
    background: COLORS.lightgreenbackground,
  },
};

type TimelineStep = {
  key: string;
  title: string;
  caption: string;
  done: boolean;
  at: string | null;
};

/** Reported → Under review → Resolved, with the time each step happened. */
const buildTimeline = (report: ApiUserReport): TimelineStep[] => {
  const reviewed = report.status === 'IN_REVIEW' || report.status === 'RESOLVED';
  const resolved = report.status === 'RESOLVED';
  return [
    {
      key: 'reported',
      title: 'Report submitted',
      caption: 'We have received your report.',
      done: true,
      at: report.createdAt,
    },
    {
      key: 'review',
      title: 'Under review',
      caption: resolved
        ? 'Our support team reviewed your issue.'
        : reviewed
        ? 'Our support team is looking into your issue.'
        : 'Our support team will look into it shortly.',
      done: reviewed,
      at: report.inReviewAt,
    },
    {
      key: 'resolved',
      title: 'Resolved',
      caption: resolved
        ? 'Your issue has been resolved. Still facing a problem? Reach us via Help & Support.'
        : 'You will see the update here once it is resolved.',
      done: resolved,
      at: report.resolvedAt,
    },
  ];
};

const formatStepTime = (value: string | null) =>
  value ? `${formatLongDate(value)}, ${formatTime(value)}` : '';

const ReportStatus: FC<ReportStatusScreenProps> = ({ navigation }) => {
  const reportsQuery = useUserReports();
  useRefreshOnFocus(reportsQuery.refetch);
  const pullToRefresh = usePullToRefresh(reportsQuery.refetch);

  const reports = reportsQuery.data ?? [];
  const isEmpty = reports.length === 0;

  const openPickup = (report: ApiUserReport) => {
    if (!report.order?._id) {
      return;
    }
    navigation.navigate('pickupDetails', {
      pickupData: { id: report.order._id },
    });
  };

  const renderTimeline = (report: ApiUserReport) => {
    const steps = buildTimeline(report);
    return (
      <View style={styles.timeline}>
        {steps.map((step, index) => {
          const isLast = index === steps.length - 1;
          const nextDone = !isLast && steps[index + 1].done;
          const dotColor =
            step.key === 'resolved' && step.done
              ? COLORS.successGreen
              : COLORS.primaryBlue;
          return (
            <View key={step.key} style={styles.stepRow}>
              {/* Dot + connector */}
              <View style={styles.stepRail}>
                <View
                  style={[
                    styles.stepDot,
                    step.done
                      ? { backgroundColor: dotColor, borderColor: dotColor }
                      : styles.stepDotPending,
                  ]}
                />
                {!isLast && (
                  <View
                    style={[
                      styles.stepLine,
                      nextDone ? styles.stepLineDone : styles.stepLinePending,
                    ]}
                  />
                )}
              </View>

              {/* Text */}
              <View style={[styles.stepContent, !isLast && styles.stepGap]}>
                <View style={styles.stepTitleRow}>
                  <CustomText
                    fontFamily={step.done ? 'plusSemiBold' : 'plusMedium'}
                    fontSize={13}
                    color={step.done ? COLORS.darkblue : COLORS.mutedText}
                  >
                    {step.title}
                  </CustomText>
                  {!!step.at && (
                    <CustomText
                      fontFamily="plusRegular"
                      fontSize={10}
                      color={COLORS.mutedText}
                    >
                      {formatStepTime(step.at)}
                    </CustomText>
                  )}
                </View>
                <CustomText
                  fontFamily="plusRegular"
                  fontSize={11}
                  color={step.done ? COLORS.secondaryText : COLORS.mutedText}
                  lineHeight={16}
                  style={styles.stepCaption}
                >
                  {step.caption}
                </CustomText>
              </View>
            </View>
          );
        })}
      </View>
    );
  };

  const renderCard = (report: ApiUserReport) => {
    const badge = STATUS_BADGE[report.status] ?? STATUS_BADGE.OPEN;
    const pickupLabel = report.order
      ? [
          `Pickup ${formatOrderId(report.order.orderId)}`,
          report.order.date ? formatShortDate(report.order.date) : '',
        ]
          .filter(Boolean)
          .join(' • ')
      : 'Pickup no longer available';

    return (
      <View key={report._id} style={styles.card}>
        {/* Report id + status */}
        <View style={styles.cardHeader}>
          <CustomText
            fontFamily="plusSemiBold"
            fontSize={12}
            color={COLORS.secondaryText}
          >
            {formatOrderId(report.reportId)}
          </CustomText>
          <View style={[styles.badge, { backgroundColor: badge.background }]}>
            <CustomText
              fontFamily="plusSemiBold"
              fontSize={11}
              color={badge.color}
            >
              {badge.label}
            </CustomText>
          </View>
        </View>

        {/* Issue */}
        <CustomText
          fontFamily="plusBold"
          fontSize={15}
          color={COLORS.darkblue}
          style={styles.issueTitle}
        >
          {REPORT_ISSUE_LABELS[report.issueType] ?? 'Problem reported'}
        </CustomText>

        {/* Pickup it is about */}
        <TouchableOpacity
          activeOpacity={0.7}
          disabled={!report.order}
          onPress={() => openPickup(report)}
          hitSlop={6}
        >
          <CustomText
            fontFamily="plusMedium"
            fontSize={12}
            color={report.order ? COLORS.primaryBlue : COLORS.mutedText}
            style={styles.pickupLink}
          >
            {pickupLabel}
          </CustomText>
        </TouchableOpacity>

        {!!report.description && (
          <View style={styles.descriptionBox}>
            <CustomText
              fontFamily="plusRegular"
              fontSize={12}
              color={COLORS.secondaryText}
              lineHeight={18}
            >
              {report.description}
            </CustomText>
          </View>
        )}

        <View style={styles.cardDivider} />

        <CustomText
          fontFamily="plusBold"
          fontSize={11}
          color={COLORS.secondaryText}
          style={styles.activityLabel}
        >
          ACTIVITY
        </CustomText>
        {renderTimeline(report)}
      </View>
    );
  };

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      {/* Header Bar */}
      <View style={styles.header}>
        <TouchableOpacity
          activeOpacity={0.7}
          hitSlop={10}
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <CustomIcon
            Icon={ICONS.backButton}
            width={verticalScale(32)}
            height={verticalScale(32)}
          />
        </TouchableOpacity>

        <CustomText
          fontFamily="plusBold"
          fontSize={18}
          color={COLORS.primaryText}
          style={styles.headerTitle}
        >
          Report Status
        </CustomText>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          isEmpty && styles.emptyScrollContent,
        ]}
        refreshControl={
          <RefreshControl
            refreshing={pullToRefresh.refreshing}
            onRefresh={pullToRefresh.onRefresh}
            colors={[COLORS.primaryBlue]}
            tintColor={COLORS.primaryBlue}
          />
        }
      >
        {!isEmpty && (
          <CustomText
            fontFamily="plusRegular"
            fontSize={12}
            color={COLORS.secondaryText}
            style={styles.subtitle}
          >
            Track the problems you reported on your pickups.
          </CustomText>
        )}

        {isEmpty && reportsQuery.isLoading && (
          <View style={styles.stateContainer}>
            <ActivityIndicator color={COLORS.primaryBlue} />
          </View>
        )}

        {isEmpty && !reportsQuery.isLoading && (
          <View style={styles.stateContainer}>
            <View style={styles.emptyIconWrapper}>
              <CustomIcon
                Icon={ICONS.reportStatus}
                width={verticalScale(48)}
                height={verticalScale(48)}
              />
            </View>
            <CustomText
              fontFamily="plusBold"
              fontSize={16}
              color={COLORS.darkblue}
              style={styles.centerText}
            >
              No reports yet
            </CustomText>
            <CustomText
              fontFamily="plusRegular"
              fontSize={12}
              color={COLORS.secondaryText}
              lineHeight={18}
              style={[styles.centerText, styles.emptySubtitle]}
            >
              {reportsQuery.isError
                ? 'Could not load your reports. Pull down to retry.'
                : 'If something goes wrong with a pickup, report it from the pickup details. You can follow its progress here.'}
            </CustomText>
          </View>
        )}

        {reports.map(renderCard)}
      </ScrollView>
    </SafeAreaView>
  );
};

export default ReportStatus;

const DOT_SIZE = verticalScale(12);

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: horizontalScale(20),
    paddingVertical: verticalScale(12),
    position: 'relative',
  },
  backButton: {
    position: 'absolute',
    left: horizontalScale(20),
    zIndex: 10,
  },
  headerTitle: {
    textAlign: 'center',
  },
  scrollContent: {
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(8),
    paddingBottom: verticalScale(40),
  },
  emptyScrollContent: {
    flexGrow: 1,
  },
  subtitle: {
    marginBottom: verticalScale(14),
  },
  stateContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: horizontalScale(24),
    paddingBottom: verticalScale(48),
  },
  emptyIconWrapper: {
    marginBottom: verticalScale(14),
  },
  centerText: {
    textAlign: 'center',
  },
  emptySubtitle: {
    marginTop: verticalScale(6),
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: horizontalScale(14),
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: horizontalScale(14),
    marginBottom: verticalScale(14),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badge: {
    paddingHorizontal: horizontalScale(10),
    paddingVertical: verticalScale(4),
    borderRadius: verticalScale(12),
  },
  issueTitle: {
    marginTop: verticalScale(8),
  },
  pickupLink: {
    marginTop: verticalScale(4),
  },
  descriptionBox: {
    marginTop: verticalScale(10),
    backgroundColor: COLORS.fillLightBackground,
    borderRadius: horizontalScale(10),
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(10),
  },
  cardDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: verticalScale(14),
  },
  activityLabel: {
    letterSpacing: 1,
    marginBottom: verticalScale(12),
  },
  timeline: {},
  stepRow: {
    flexDirection: 'row',
  },
  stepRail: {
    width: DOT_SIZE,
    alignItems: 'center',
    marginRight: horizontalScale(12),
  },
  stepDot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
    borderWidth: 2,
    marginTop: verticalScale(3),
  },
  stepDotPending: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.disabledMain,
  },
  stepLine: {
    flex: 1,
    width: 2,
    marginVertical: verticalScale(2),
  },
  stepLineDone: {
    backgroundColor: COLORS.primaryBlue,
  },
  stepLinePending: {
    backgroundColor: COLORS.disabledMain,
  },
  stepContent: {
    flex: 1,
  },
  stepGap: {
    paddingBottom: verticalScale(14),
  },
  stepTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: horizontalScale(8),
  },
  stepCaption: {
    marginTop: verticalScale(2),
  },
});
