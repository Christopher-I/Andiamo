import { StyleSheet } from "react-native";
import getStoredState from "redux-persist/es/getStoredState";
import Common, { Settings, SortByEnum, AUTHORIZATION_LEVEL, DISTANCES } from "../Common/Common";
import { Platform } from "react-native";
import { SPACING, RADIUS, SHADOW, COLORS, FONT_SIZE, FONT_WEIGHT, SIZE, TYPOGRAPHY } from "../theme";

export default StyleSheet.create({
  // ============================================================================
  // COLOR UTILITIES
  // ============================================================================
  blueColor: {
    color: COLORS.BLUE,
  },
  grayColor: {
    color: COLORS.GRAY,
  },
  redColor: {
    color: COLORS.RED,
  },
  greenColor: {
    color: COLORS.GREEN,
  },
  backgroundColor: {
    color: COLORS.WHITE,
  },

  // ============================================================================
  // TEXT STYLES
  // ============================================================================
  infoText: {
    fontSize: FONT_SIZE.lg,
    color: COLORS.GRAY,
  },
  headerText: {
    fontSize: FONT_SIZE.xl,
    textAlign: "center",
    margin: SPACING.md,
    fontWeight: FONT_WEIGHT.bold,
  },
  iconText: {
    fontSize: FONT_SIZE.xs,
    textAlign: "center",
    color: COLORS.BLUE,
  },
  iconTextGray: {
    fontSize: FONT_SIZE.xs,
    textAlign: "center",
    color: COLORS.GRAY,
  },
  iconTextBlack: {
    fontSize: FONT_SIZE.xs,
    textAlign: "center",
    color: COLORS.BLACK,
  },
  linkText: {
    fontSize: FONT_SIZE.md,
    textAlign: "center",
    color: COLORS.DARK_BLUE,
  },
  label: {
    fontWeight: FONT_WEIGHT.bold,
    textAlignVertical: "top",
    fontSize: FONT_SIZE.lg,
    padding: SPACING.xs,
  },
  text_info_gray: {
    textAlignVertical: "top",
    fontSize: FONT_SIZE.lg,
    padding: SPACING.xs,
    color: COLORS.GRAY,
  },
  text_label_blue_centered: {
    fontWeight: FONT_WEIGHT.bold,
    textAlignVertical: "top",
    textAlign: "center",
    fontSize: FONT_SIZE.lg,
    padding: SPACING.xs,
    color: COLORS.BLUE,
  },
  text_label_blue: {
    fontWeight: FONT_WEIGHT.bold,
    textAlignVertical: "top",
    fontSize: FONT_SIZE.lg,
    padding: SPACING.xs,
    textAlign: "left",
    color: COLORS.BLUE,
  },
  text_label_gray: {
    fontWeight: FONT_WEIGHT.bold,
    textAlignVertical: "top",
    fontSize: FONT_SIZE.xl,
    padding: SPACING.xs,
    textAlign: "left",
    color: COLORS.GRAY,
  },
  text_label_black: {
    fontWeight: FONT_WEIGHT.bold,
    textAlignVertical: "top",
    fontSize: FONT_SIZE.xl,
    padding: SPACING.xs,
    textAlign: "left",
    color: COLORS.BLACK,
  },
  text_info_black: {
    textAlignVertical: "top",
    fontSize: FONT_SIZE.md,
    padding: SPACING.xs,
  },
  item_text: {
    flex: 1,
    fontSize: FONT_SIZE.md,
    textAlign: "left",
  },
  text_heading_blue: {
    fontWeight: FONT_WEIGHT.bold,
    textAlignVertical: "top",
    fontSize: FONT_SIZE.xxl,
    padding: SPACING.xs,
    color: COLORS.BLUE,
    textAlign: "center",
  },
  searchText: {
    fontSize: FONT_SIZE.md,
    backgroundColor: COLORS.WHITE,
  },
  buttonText: {
    textAlign: "center",
    color: COLORS.WHITE,
    fontWeight: FONT_WEIGHT.bold,
  },

  // ============================================================================
  // BUTTON STYLES
  // ============================================================================
  buttonStyle: {
    marginTop: SPACING.md,
    marginBottom: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
    marginLeft: SPACING.sm,
    marginRight: SPACING.sm,
    backgroundColor: COLORS.BLUE,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.BLUE,
    ...SHADOW.sm,
  },
  buttonStyleBLACK: {
    marginTop: SPACING.md,
    marginBottom: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
    marginLeft: SPACING.sm,
    marginRight: SPACING.sm,
    backgroundColor: COLORS.BLACK,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.BLACK,
    ...SHADOW.sm,
  },
  buttonContainer: {
    backgroundColor: COLORS.BLUE,
    padding: SPACING.lg,
    height: SIZE.button.height,
    marginBottom: SPACING.xl,
  },

  // ============================================================================
  // VIEW CONTAINERS
  // ============================================================================
  textLinkView: {
    marginTop: SPACING.xs,
    marginBottom: SPACING.xs,
    paddingTop: SPACING.xs,
    paddingBottom: SPACING.xs,
    marginLeft: SPACING.sm,
    marginRight: SPACING.sm,
  },
  roundedViewThin: {
    marginTop: SPACING.xs,
    marginBottom: SPACING.xs,
    paddingTop: SPACING.xs,
    paddingBottom: SPACING.xs,
    marginLeft: SPACING.sm,
    marginRight: SPACING.sm,
    backgroundColor: COLORS.WHITE,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.WHITE,
    ...SHADOW.sm,
  },
  roundedView: {
    marginTop: SPACING.xs,
    marginBottom: SPACING.xs,
    paddingTop: SPACING.xs,
    paddingBottom: SPACING.xs,
    marginLeft: SPACING.sm,
    marginRight: SPACING.sm,
    backgroundColor: COLORS.WHITE,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.WHITE,
    ...SHADOW.sm,
  },
  roundedViewFatNoShadow: {
    marginTop: SPACING.md,
    marginBottom: SPACING.md,
    marginLeft: SPACING.xs,
    marginRight: SPACING.xs,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.lg,
    paddingLeft: SPACING.xs,
    paddingRight: SPACING.xs,
    backgroundColor: COLORS.WHITE,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.WHITE,
  },
  boxWithShadow: {
    ...SHADOW.sm,
  },
  roundedViewOutlineTaller: {
    marginTop: SPACING.xs,
    marginBottom: SPACING.xs,
    marginLeft: SPACING.xs,
    marginRight: SPACING.xs,
    paddingTop: SPACING.xs,
    paddingBottom: SPACING.xs,
    paddingLeft: SPACING.xs,
    paddingRight: SPACING.xs,
    backgroundColor: COLORS.WHITE,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.BLUE,
    minHeight: 200,
  },
  roundedViewOutlineTall: {
    marginTop: SPACING.xs,
    marginBottom: SPACING.xs,
    marginLeft: SPACING.xs,
    marginRight: SPACING.xs,
    paddingTop: SPACING.xs,
    paddingBottom: SPACING.xs,
    paddingLeft: SPACING.xs,
    paddingRight: SPACING.xs,
    backgroundColor: COLORS.WHITE,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.BLUE,
    minHeight: 100,
  },
  roundedViewOutline: {
    marginTop: SPACING.xs,
    marginBottom: SPACING.xs,
    marginLeft: SPACING.xs,
    marginRight: SPACING.xs,
    paddingTop: SPACING.xs,
    paddingBottom: SPACING.xs,
    paddingLeft: SPACING.xs,
    paddingRight: SPACING.xs,
    backgroundColor: COLORS.WHITE,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.BLUE,
  },
  roundedViewOutlineGray: {
    marginTop: SPACING.xs,
    marginBottom: SPACING.xs,
    marginLeft: SPACING.xs,
    marginRight: SPACING.xs,
    paddingTop: SPACING.xs,
    paddingBottom: SPACING.xs,
    paddingLeft: SPACING.xs,
    paddingRight: SPACING.xs,
    backgroundColor: "#f0f0f0",
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.GRAY,
  },
  roundedViewOutlineSkinny: {
    marginTop: SPACING.xxs,
    marginBottom: SPACING.xxs,
    marginLeft: SPACING.xxs,
    marginRight: SPACING.xxs,
    paddingTop: SPACING.xxs,
    paddingBottom: SPACING.xxs,
    paddingLeft: SPACING.xxs,
    paddingRight: SPACING.xxs,
    backgroundColor: COLORS.WHITE,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.BLUE,
  },
  roundedViewOutlineSkinnyGray: {
    marginTop: SPACING.xxs,
    marginBottom: SPACING.xxs,
    marginLeft: SPACING.xxs,
    marginRight: SPACING.xxs,
    paddingTop: SPACING.xxs,
    paddingBottom: SPACING.xxs,
    paddingLeft: SPACING.xxs,
    paddingRight: SPACING.xxs,
    backgroundColor: "#f0f0f0",
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.GRAY,
  },

  // ============================================================================
  // LAYOUT CONTAINERS
  // ============================================================================
  appBar: {
    height: SIZE.button.height,
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    backgroundColor: COLORS.WHITE,
  },
  container: {
    flex: 1,
    justifyContent: "flex-start",
    backgroundColor: COLORS.VERY_LIGHT_GRAY,
  },
  containerSafe: {
    flex: 1,
    justifyContent: "flex-start",
    backgroundColor: COLORS.VERY_LIGHT_GRAY,
    edges: ['top', 'left', 'right']
  },
  containerGray: {
    flex: 1,
    justifyContent: "flex-start",
    backgroundColor: COLORS.LIGHT_GRAY,
  },
  headerBar: {
    height: SIZE.button.height,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#ffffff",
  },
  headerBarGray: {
    height: SIZE.button.height,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#f0f0f0",
  },
  headerBgLeft: {
    flex: 6,
    flexDirection: "row",
    justifyContent: "flex-end",
    backgroundColor: COLORS.WHITE,
    alignItems: "center",
    height: SIZE.button.height,
  },
  headerBgRight: {
    flex: 5,
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: COLORS.WHITE,
    alignItems: "center",
    height: SIZE.button.height,
  },
  SectionList: {
    alignSelf: "stretch",
    flex: 100,
    flexDirection: "row",
    justifyContent: "flex-start",
    alignItems: "center",
    backgroundColor: COLORS.LIGHT_GRAY,
  },
  formContainer: {
    padding: SPACING.md,
  },
  inputViews: {
    alignItems: "stretch",
    marginBottom: SPACING.md,
  },

  // ============================================================================
  // ICONS & IMAGES
  // ============================================================================
  iconStyle: {
    color: COLORS.BLUE,
  },
  iconStyleWhite: {
    color: COLORS.WHITE,
  },
  image: {
    width: SIZE.image.small,
    height: SIZE.image.small,
    resizeMode: "contain",
    borderRadius: RADIUS.md,
    overflow: "hidden",
  },
  icon: {
    width: SIZE.icon.md,
    height: SIZE.icon.md,
  },
  rounded_image: {
    width: SIZE.image.thumbnail,
    height: SIZE.image.thumbnail,
    resizeMode: "contain",
    borderRadius: RADIUS.md,
    overflow: "hidden",
  },
  rounded_image_medium: {
    width: SIZE.image.medium,
    height: SIZE.image.medium,
    resizeMode: "contain",
    borderRadius: RADIUS.md,
    overflow: "hidden",
  },
  rounded_image_large: {
    width: SIZE.image.large,
    height: SIZE.image.large,
    resizeMode: "contain",
    borderRadius: RADIUS.md,
    overflow: "hidden",
  },

  // ============================================================================
  // INPUT STYLES
  // ============================================================================
  input: {
    color: COLORS.GRAY,
  },
});
