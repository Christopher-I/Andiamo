/**
 * YouScreen — the "You" bottom tab.
 *
 * The account / preferences / utility hub for the app. Replaces the old
 * MainScreen top-bar strip (USER / GUIDE / EDIT / Star / INFO) as the
 * single home for personal, preference, and informational destinations.
 *
 * Every row here calls navigation.navigate on an existing stack screen
 * (Settings, About, Help, UserDetails, Login, Register, ResetPassword,
 * Tickets) — no new screens are introduced, just a single consolidated
 * entry point.
 */

import React, { Component } from "react";
import { ScrollView, View, Pressable, Switch, StyleSheet } from "react-native";
import { connect } from "react-redux";
import { Ionicons, FontAwesome } from "@expo/vector-icons";
import { setUserInfo } from "../Store/Actions/Actions";
import DataBase from "../dataBase/liquidGuides";
import {
  Screen,
  Text,
  Card,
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

class YouScreen extends Component {
  _row = (row) => {
    const {
      icon,
      iconColor,
      label,
      description,
      onPress,
      danger,
      trailing,
      isFirst,
      isLast,
    } = row;

    return (
      <Pressable
        key={label}
        onPress={onPress}
        disabled={!onPress}
        accessibilityRole="button"
        accessibilityLabel={label}
        style={({ pressed }) => [
          styles.row,
          isFirst && styles.rowFirst,
          isLast && styles.rowLast,
          pressed && styles.rowPressed,
        ]}
      >
        <View
          style={[
            styles.rowIconWell,
            danger && { backgroundColor: SEMANTIC_COLORS.dangerSubtle },
          ]}
        >
          <Ionicons
            name={icon}
            size={18}
            color={danger ? SEMANTIC_COLORS.danger : iconColor ?? SEMANTIC_COLORS.onSurface}
          />
        </View>
        <View style={styles.rowTextBlock}>
          <Text
            style={[
              styles.rowLabel,
              danger && { color: SEMANTIC_COLORS.danger },
            ]}
          >
            {label}
          </Text>
          {description ? (
            <Text variant="caption" style={styles.rowDescription}>
              {description}
            </Text>
          ) : null}
        </View>
        {trailing ? (
          <View style={styles.rowTrailing}>{trailing}</View>
        ) : (
          <Ionicons
            name="chevron-forward"
            size={18}
            color={SEMANTIC_COLORS.onSurfaceFaint}
          />
        )}
      </Pressable>
    );
  };

  _section = (title, rows) => (
    <View style={styles.section}>
      <Text variant="caption" style={styles.sectionLabel}>
        {title}
      </Text>
      <Card variant="default" padding="none">
        {rows.map((r, i) =>
          this._row({
            ...r,
            isFirst: i === 0,
            isLast: i === rows.length - 1,
          })
        )}
      </Card>
    </View>
  );

  _toggleEditMode = () => {
    const user_info = { ...(this.props.user_info ?? {}) };
    const current = user_info.edit_mode || "Off";
    user_info.edit_mode = current === "Off" ? "On" : "Off";
    this.props.onSetUserInfo(user_info);
    if (DataBase && DataBase.writeSettings) {
      try {
        DataBase.writeSettings();
      } catch (e) {
        // no-op: writeSettings may not exist in all builds
      }
    }
  };

  _goto = (route, params) => () => {
    this.props.navigation.navigate(route, params);
  };

  render() {
    const user_info = this.props.user_info || {};
    const isLoggedIn = !!user_info.uid;
    const userName =
      user_info.display_name || user_info.email || (isLoggedIn ? "Signed in" : "Guest");
    const userSub = isLoggedIn
      ? user_info.email || ""
      : "Sign in to sync your guides";
    const editOn = user_info.edit_mode && user_info.edit_mode !== "Off";

    return (
      <Screen padded={false} keyboardAvoiding={false}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Text variant="display" style={styles.headerTitle}>
              You
            </Text>
          </View>

          <View style={styles.profileCardWrap}>
            <Card variant="elevated" padding="lg" style={styles.profileCard}>
              <View style={styles.avatar}>
                <FontAwesome
                  name="user"
                  size={24}
                  color={SEMANTIC_COLORS.accent}
                />
              </View>
              <View style={styles.profileBody}>
                <Text style={styles.profileName} numberOfLines={1}>
                  {userName}
                </Text>
                <Text
                  variant="bodyMuted"
                  style={styles.profileSub}
                  numberOfLines={1}
                >
                  {userSub}
                </Text>
              </View>
              <Pressable
                onPress={
                  isLoggedIn
                    ? this._goto("UserDetails")
                    : this._goto("Login")
                }
                accessibilityRole="button"
                accessibilityLabel={isLoggedIn ? "Edit profile" : "Sign in"}
                style={styles.profileAction}
              >
                <Text style={styles.profileActionText}>
                  {isLoggedIn ? "Edit" : "Sign in"}
                </Text>
              </Pressable>
            </Card>
          </View>

          {this._section("Guide", [
            {
              icon: "create-outline",
              label: "Edit mode",
              description: editOn
                ? "Edit actions are visible across the app"
                : "Turn on to show editing tools",
              onPress: this._toggleEditMode,
              trailing: (
                <Switch
                  value={!!editOn}
                  onValueChange={this._toggleEditMode}
                  trackColor={{
                    false: SEMANTIC_COLORS.border,
                    true: SEMANTIC_COLORS.accent,
                  }}
                  thumbColor="#ffffff"
                />
              ),
            },
            {
              icon: "color-palette-outline",
              label: "Guide style",
              description: "Switch between photo mosaic and user content",
              onPress: this._goto("MultiSelectDialog", {
                selectionList: ["Photo Mosaic", "User Content"],
                selectedItems: this.props.GuideFormat || "User Content",
                edit_type: "GuideFormat",
                title: "Style",
                selectText: "Select",
                mode: "uni",
              }),
            },
          ])}

          {this._section("Partners", [
            {
              icon: "pricetag-outline",
              label: "Partner offers",
              description: "Support the app by booking travel here",
              onPress: this._goto("Tickets"),
            },
          ])}

          {this._section("Help & preferences", [
            {
              icon: "settings-outline",
              label: "Settings",
              onPress: this._goto("Settings"),
            },
            {
              icon: "help-circle-outline",
              label: "Help",
              onPress: this._goto("Help"),
            },
            {
              icon: "information-circle-outline",
              label: "About",
              onPress: this._goto("About"),
            },
          ])}

          {isLoggedIn
            ? this._section("Account", [
                {
                  icon: "log-out-outline",
                  label: "Sign out",
                  danger: true,
                  onPress: () => {
                    const cleared = { ...user_info, uid: null };
                    this.props.onSetUserInfo(cleared);
                  },
                },
              ])
            : this._section("Account", [
                {
                  icon: "log-in-outline",
                  label: "Sign in",
                  description: "Access your cloud guides",
                  onPress: this._goto("Login"),
                },
              ])}
        </ScrollView>
      </Screen>
    );
  }
}

const styles = StyleSheet.create({
  scroll: {
    paddingBottom: SPACING.xxxl,
  },
  header: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.md,
  },
  headerTitle: {},
  profileCardWrap: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.lg,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.full,
    backgroundColor: SEMANTIC_COLORS.accentSubtle,
    alignItems: "center",
    justifyContent: "center",
  },
  profileBody: {
    flex: 1,
  },
  profileName: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.semibold,
    color: SEMANTIC_COLORS.onSurface,
    marginBottom: 2,
    letterSpacing: -0.2,
  },
  profileSub: {},
  profileAction: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md,
    backgroundColor: SEMANTIC_COLORS.surfaceSunken,
  },
  profileActionText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    color: SEMANTIC_COLORS.onSurface,
  },
  section: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  sectionLabel: {
    marginBottom: SPACING.sm,
    marginLeft: SPACING.sm,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    fontWeight: FONT_WEIGHT.semibold,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    gap: SPACING.md,
    borderTopWidth: BORDER_WIDTH.thin,
    borderTopColor: SEMANTIC_COLORS.border,
  },
  rowFirst: {
    borderTopWidth: 0,
  },
  rowLast: {},
  rowPressed: {
    backgroundColor: SEMANTIC_COLORS.surfaceSunken,
  },
  rowIconWell: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    backgroundColor: SEMANTIC_COLORS.surfaceSunken,
    alignItems: "center",
    justifyContent: "center",
  },
  rowTextBlock: {
    flex: 1,
  },
  rowLabel: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.medium,
    color: SEMANTIC_COLORS.onSurface,
  },
  rowDescription: {
    marginTop: 2,
  },
  rowTrailing: {
    marginLeft: SPACING.sm,
  },
});

function mapStateToProps(state) {
  return {
    user_info: state.theGuideReducer.user_info,
    GuideFormat: state.theGuideReducer.GuideFormat,
  };
}

function mapDispatchToProps(dispatch) {
  return {
    onSetUserInfo: (user_info) => dispatch(setUserInfo(user_info)),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(YouScreen);
