/**
 * LibraryScreen — the "Library" bottom tab.
 *
 * Shows your local / downloaded / created guides as elevated cards.
 * Reuses the existing GuidesToDisplay Redux state and the same selection
 * flow as Guides.js — tapping a guide decodes and loads it, then navigates
 * back to Home. This is a lighter, modern replacement that lives in the
 * new IA as a top-level destination.
 *
 * The old Guides.js stays registered as a stack screen so any existing
 * navigation.navigate('Guides') call sites keep working.
 */

import React, { Component } from "react";
import {
  FlatList,
  Image,
  StyleSheet,
  View,
  Alert,
  TouchableOpacity,
} from "react-native";
import { connect } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import Guide from "../Models/Guide";
import {
  deleteGuide,
  downloadGuideFb,
  getPlacesToDisplay,
} from "../Store/Actions/Actions";
import Common from "../Common/Common";
import {
  Screen,
  Text,
  Card,
  Skeleton,
  EmptyState,
  Button,
} from "../components/primitives";
import {
  SEMANTIC_COLORS,
  SPACING,
  RADIUS,
  RADIUS_LG,
  BORDER_WIDTH,
  FONT_SIZE,
  FONT_WEIGHT,
} from "../theme";

class LibraryScreen extends Component {
  getImageURLString = (str) => {
    return Common.getImageURL(
      str,
      Common.getFBPath(this.props.guide_id, this.props.user_info),
      true
    );
  };

  selectGuide = (guide_id) => {
    if (!this.props.GuidesList) return;
    const raw = this.props.GuidesList.get_guide_json(guide_id);
    if (!raw) return;

    // get_guide_json returns either a JSON string or an already-parsed object
    // depending on how the guide was hydrated. Defensively handle both —
    // decodeGuideFb wants the parsed object and the action creator wants the
    // JSON string for persistence.
    let guide_obj;
    let guide_json;
    try {
      if (typeof raw === "string") {
        guide_json = raw;
        guide_obj = JSON.parse(raw);
      } else {
        guide_obj = raw;
        guide_json = JSON.stringify(raw);
      }
    } catch (e) {
      Alert.alert("Could not open guide", "The stored guide data is invalid.");
      return;
    }

    const GuideObj = new Guide(guide_id);
    const decoded = GuideObj.decodeGuideFb(guide_obj, null);
    if (decoded !== true) {
      Alert.alert("Could not open guide", "The guide could not be decoded.");
      return;
    }
    GuideObj.schedule.getPlaces_InSchedule();
    this.props.onDownloadGuideFb(
      guide_id,
      guide_json,
      GuideObj,
      GuideObj.attributes
    );
    // Switch to the Home tab after loading
    this.props.navigation.navigate("MainScreen");
  };

  deleteGuide = (guide_id) => {
    Alert.alert(
      "Delete guide?",
      "This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => this.props.onDeleteGuide(guide_id),
        },
      ],
      { cancelable: true }
    );
  };

  showExplore = () => {
    this.props.navigation.navigate("GuideDownload");
  };

  renderItem = ({ item }) => {
    const imgSource = this.getImageURLString(item.attributes["image"]);
    const imageIsString = typeof imgSource === "string";
    const guideName = item.attributes["guide_name"] || "Untitled";
    const description = item.attributes["description"] || "";
    const language = item.attributes["language"] || "";

    return (
      <Card variant="elevated" style={styles.card}>
        <TouchableOpacity
          onPress={() => this.selectGuide(item.id)}
          accessibilityRole="button"
          accessibilityLabel={`Open guide ${guideName}`}
        >
          <View style={styles.row}>
            <View style={styles.imageWell}>
              {imageIsString ? (
                <Image style={styles.image} source={{ uri: imgSource }} />
              ) : (
                <Image style={styles.image} source={imgSource} />
              )}
            </View>
            <View style={styles.body}>
              <Text
                style={styles.guideName}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {guideName}
              </Text>
              {description ? (
                <Text
                  variant="bodyMuted"
                  numberOfLines={2}
                  ellipsizeMode="tail"
                  style={styles.description}
                >
                  {description}
                </Text>
              ) : null}
              {language ? (
                <View style={styles.metaPill}>
                  <Text style={styles.metaPillText}>{language}</Text>
                </View>
              ) : null}
            </View>
          </View>
        </TouchableOpacity>
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={[styles.actionButton, styles.actionPrimary]}
            onPress={() => this.selectGuide(item.id)}
            accessibilityRole="button"
            accessibilityLabel={`Load ${guideName}`}
          >
            <Ionicons
              name="play"
              size={16}
              color={SEMANTIC_COLORS.onAccent}
            />
            <Text style={styles.actionPrimaryLabel}>Open</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.actionGhost]}
            onPress={() => this.deleteGuide(item.id)}
            accessibilityRole="button"
            accessibilityLabel={`Delete ${guideName}`}
          >
            <Ionicons
              name="trash-outline"
              size={16}
              color={SEMANTIC_COLORS.danger}
            />
          </TouchableOpacity>
        </View>
      </Card>
    );
  };

  renderLoading = () => (
    <View style={styles.loadingBlock}>
      {[0, 1, 2].map((i) => (
        <Card key={i} variant="elevated" style={styles.card}>
          <View style={styles.row}>
            <Skeleton width={80} height={80} radius={RADIUS.md} />
            <View style={styles.body}>
              <Skeleton width="70%" height={18} />
              <View style={{ height: SPACING.sm }} />
              <Skeleton width="100%" height={12} />
              <View style={{ height: SPACING.xs }} />
              <Skeleton width="55%" height={12} />
            </View>
          </View>
        </Card>
      ))}
    </View>
  );

  renderEmpty = () => (
    <EmptyState
      title="No guides yet"
      description="Browse the Explore tab to find featured and shared guides, or create your own."
      actionLabel="Browse Explore"
      onAction={this.showExplore}
    />
  );

  render() {
    const guides = this.props.GuidesToDisplay || [];
    const isLoading = this.props.activityIndicator == true;
    const isEmpty = !isLoading && guides.length === 0;

    return (
      <Screen padded={false} keyboardAvoiding={false}>
        <View style={styles.header}>
          <Text variant="display" style={styles.headerTitle}>
            Library
          </Text>
          <Text variant="bodyMuted" style={styles.headerSubtitle}>
            Your downloaded and created guides
          </Text>
        </View>

        {isLoading ? (
          this.renderLoading()
        ) : isEmpty ? (
          this.renderEmpty()
        ) : (
          <FlatList
            data={guides}
            keyExtractor={(item) => item.id}
            renderItem={this.renderItem}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        )}
      </Screen>
    );
  }
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.lg,
  },
  headerTitle: {
    marginBottom: SPACING.xxs,
  },
  headerSubtitle: {},
  listContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xxxl,
  },
  card: {
    marginBottom: SPACING.lg,
    padding: SPACING.lg,
  },
  row: {
    flexDirection: "row",
    gap: SPACING.lg,
  },
  imageWell: {
    width: 80,
    height: 80,
    borderRadius: RADIUS.md,
    overflow: "hidden",
    backgroundColor: SEMANTIC_COLORS.surfaceSunken,
  },
  image: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  body: {
    flex: 1,
    justifyContent: "flex-start",
  },
  guideName: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.semibold,
    color: SEMANTIC_COLORS.onSurface,
    marginBottom: SPACING.xs,
    letterSpacing: -0.2,
  },
  description: {
    marginBottom: SPACING.sm,
  },
  metaPill: {
    alignSelf: "flex-start",
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
    backgroundColor: SEMANTIC_COLORS.accentSubtle,
  },
  metaPillText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
    color: SEMANTIC_COLORS.accent,
    letterSpacing: 0.2,
    textTransform: "uppercase",
  },
  actionRow: {
    flexDirection: "row",
    gap: SPACING.sm,
    marginTop: SPACING.lg,
    paddingTop: SPACING.md,
    borderTopWidth: BORDER_WIDTH.thin,
    borderTopColor: SEMANTIC_COLORS.border,
  },
  actionButton: {
    height: 40,
    borderRadius: RADIUS.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACING.md,
    gap: SPACING.sm,
  },
  actionPrimary: {
    flex: 1,
    backgroundColor: SEMANTIC_COLORS.accent,
  },
  actionPrimaryLabel: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    color: SEMANTIC_COLORS.onAccent,
  },
  actionGhost: {
    width: 40,
    backgroundColor: SEMANTIC_COLORS.dangerSubtle,
  },
  loadingBlock: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
  },
});

function mapStateToProps(state) {
  return {
    GuidesToDisplay: state.theGuideReducer.GuidesToDisplay,
    GuidesList: state.theGuideReducer.GuidesList,
    activityIndicator: state.theGuideReducer.activityIndicator,
    guide_id: state.theGuideReducer.guide_id,
    user_info: state.theGuideReducer.user_info,
  };
}

function mapDispatchToProps(dispatch) {
  return {
    onDeleteGuide: (guide_id) => dispatch(deleteGuide(guide_id)),
    onDownloadGuideFb: (guide_id, guide_json, guide_obj, guide_attributes) =>
      dispatch(
        downloadGuideFb(guide_id, guide_json, guide_obj, guide_attributes)
      ),
    onGetPlacesToDisplay: (guide_id) => dispatch(getPlacesToDisplay(guide_id)),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(LibraryScreen);
