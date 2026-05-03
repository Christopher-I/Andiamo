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
  setActivityIndicator,
} from "../Store/Actions/Actions";
import Common from "../Common/Common";
import DataBase from "../dataBase/liquidGuides";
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
    // Fast path: if the tapped library row is already the currently-loaded
    // guide, no re-fetch is needed — just bounce to Home. This is the
    // common case since most users only have one active guide in state.
    const currentId = this.props.guide_id;
    if (currentId != null && String(currentId) === String(guide_id)) {
      this.props.navigation.navigate("BottomTabs", { screen: "MainScreen" });
      return;
    }

    // Otherwise the full guide JSON lives in the backend, not Redux —
    // GuidesList only stores a metadata record (id + attributes), not the
    // full places/schedule/chapters tree. Re-fetch via the canonical
    // DataBase.readGuideData callback flow and dispatch downloadGuideFb
    // with the full object once we have it.
    if (!DataBase || !DataBase.readGuideData) {
      Alert.alert(
        "Could not open guide",
        "Guide storage is not available on this device."
      );
      return;
    }

    this.props.onsetActivityIndicator(true);
    try {
      DataBase.readGuideData(guide_id, (res) => {
        this.props.onsetActivityIndicator(false);
        if (!res || res.pass !== true) {
          Alert.alert("Could not open guide", "Guide could not be loaded.");
          return;
        }
        try {
          const raw = res.res && res.res.data;
          const guide_obj =
            typeof raw === "string" ? JSON.parse(raw) : raw;
          const guide_json =
            typeof raw === "string" ? raw : JSON.stringify(raw);
          const GuideObj = new Guide(guide_id);
          const decoded = GuideObj.decodeGuideFb(guide_obj, null);
          if (decoded !== true) {
            Alert.alert(
              "Could not open guide",
              "The guide data could not be decoded."
            );
            return;
          }
          GuideObj.schedule.getPlaces_InSchedule();
          this.props.onDownloadGuideFb(
            guide_id,
            guide_json,
            GuideObj,
            GuideObj.attributes
          );
          this.props.navigation.navigate("BottomTabs", {
            screen: "MainScreen",
          });
        } catch (e) {
          Alert.alert(
            "Could not open guide",
            "An error occurred while decoding the guide."
          );
        }
      });
    } catch (e) {
      this.props.onsetActivityIndicator(false);
      Alert.alert("Could not open guide", "Unable to contact guide storage.");
    }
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
    this.props.navigation.navigate("BottomTabs", { screen: "GuideDownload" });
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
    onsetActivityIndicator: (value) => dispatch(setActivityIndicator(value)),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(LibraryScreen);
